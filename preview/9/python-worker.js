'use strict';
const base='https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
let engine;
const boot=async()=>{importScripts(base+'pyodide.js');return loadPyodide({indexURL:base});};
const scaffold=`
import ast, io, json
from contextlib import redirect_stdout
_allowed_nodes = set("Module Expr Assign AugAssign Name Store Load Constant List Subscript Slice UnaryOp UAdd USub BinOp Add Sub Mult Div FloorDiv Mod Call Attribute Tuple Compare Eq NotEq Gt GtE Lt LtE If IfExp BoolOp And Or Not For Pass".split())
_builtins = {"print": print, "len": len, "sum": sum, "float": float, "int": int, "list": list, "range": range, "round": round, "min": min, "max": max}
def work(req):
    code = req["code"]
    try:
        tree = ast.parse(code)
        for n in ast.walk(tree):
            if type(n).__name__ not in _allowed_nodes:
                return {"message": "У цій вправі доступні звичайні дії зі списками. Перевір рядок " + str(getattr(n, "lineno", 1)) + "."}
            if isinstance(n, ast.Name) and n.id.startswith("_"):
                return {"message": "Використовуй звичайні імена змінних, наприклад rain."}
            if isinstance(n, ast.Attribute) and (n.attr != "append" or not isinstance(n.value, ast.Name)):
                return {"message": "У цій вправі зі спискових методів доступний append()."}
            if isinstance(n, ast.Call) and not ((isinstance(n.func, ast.Name) and n.func.id in _builtins) or isinstance(n.func, ast.Attribute)):
                return {"message": "Перевір назву команди в рядку " + str(n.lineno) + "."}
        compiled = compile(tree, "<завдання>", "exec")
        output, values = [], []
        for dataset in req["cases"]:
            env = {k: list(v) for k, v in dataset.items()}
            remaining = [1500]
            def short_print(*args):
                if remaining[0] <= 0:
                    return
                line = " ".join(str(a)[:240] for a in args)[:500]
                remaining[0] -= len(line) + 1
                print(line[:max(0, remaining[0] + len(line) + 1)])
            env["__builtins__"] = dict(_builtins, print=short_print)
            buf = io.StringIO()
            with redirect_stdout(buf):
                exec(compiled, env)
            output.append(buf.getvalue().strip())
            values.append({k: env[k] if type(env.get(k)) in (int, float) and abs(env[k]) < 1e8 else None for k in req["keys"]})
        return {"output": output, "values": values}
    except (SyntaxError, NameError, IndexError, TypeError, ValueError, ZeroDivisionError) as e:
        tb = e.__traceback__
        while tb and tb.tb_next: tb = tb.tb_next
        line = getattr(e, "lineno", None) or (tb.tb_lineno if tb else 1)
        tips = {"SyntaxError":"Перевір дужки, коми та відступи.", "IndentationError":"Перевір відступ на початку рядка.", "NameError":"Перевір, чи правильно написано ім’я змінної або команди.", "IndexError":"Такої позиції в списку немає. Перший індекс — 0.", "TypeError":"Перевір, чи потрібне тут число, список або індекс.", "ValueError":"Перевір значення в цьому рядку.", "ZeroDivisionError":"На нуль ділити не можна."}
        return {"message": "Рядок " + str(line) + ": " + tips.get(type(e).__name__, "Перевір запис коду.")}
`;
self.onmessage=async ({data})=>{
 try{
  if(!engine){engine=await boot();engine.runPython(scaffold);}
  self.postMessage({phase:'working'});
  engine.globals.set('request_json',JSON.stringify(data));
  const result=JSON.parse(engine.runPython('json.dumps(work(json.loads(request_json)), allow_nan=False)'));
  self.postMessage({result});
 }catch{self.postMessage({result:{message:'Не вдалося виконати код. Перевір підключення до інтернету або спробуй коротший запис.'}});}
};
