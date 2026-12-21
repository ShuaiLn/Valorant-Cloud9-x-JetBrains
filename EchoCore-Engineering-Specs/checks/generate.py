"""Generate contract declarations for the review bundle. No service imports."""
from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]


def declarations(definitions, ts):
    prefix = "//" if ts else "#"
    result = [prefix + " Generated shape declarations. Validate all constraints against the matching JSON Schema."]
    if not ts:
        result.append("from typing import Literal, TypedDict, NotRequired")
    counter = 0
    def render(x, top=False):
        nonlocal counter
        if "$ref" in x:
            name = x["$ref"].split("/")[-1]
            return name if ts else repr(name)
        if "const" in x or "enum" in x:
            choices = x.get("enum", [x.get("const")])
            return " | ".join(map(json.dumps, choices)) if ts else "Literal[" + ", ".join(map(repr, choices)) + "]"
        if "type" not in x and ("anyOf" in x or "oneOf" in x):
            items = [render(item) for item in x.get("oneOf", x.get("anyOf"))]
            return " | ".join(items) if ts else "Union[" + ", ".join(items) + "]"
        kind = x["type"]
        if isinstance(kind, list):
            return render({"anyOf":[{"type":t} for t in kind]})
        if kind == "array":
            return ("Array<" + render(x["items"]) + ">" if ts else "list[" + render(x["items"]) + "]")
        if kind == "object":
            fields = []
            for key, sub in x["properties"].items():
                required = key in x.get("required", [])
                if ts:
                    fields.append(json.dumps(key) + (": " if required else "?: ") + render(sub))
                else:
                    value = render(sub)
                    fields.append(repr(key) + ": " + (value if required else "NotRequired[" + value + "]"))
            shape = "{ " + (", ".join(fields)) + " }"
            if ts or top:
                return shape
            counter += 1
            label = "Nested" + str(counter)
            result.append(label + " = TypedDict(" + repr(label) + ", " + shape + ")")
            return label
        return ({"integer": "number"}.get(kind, kind) if ts else
                {"string":"str","number":"float","integer":"int","null":"None","boolean":"bool"}[kind])
    if not ts:
        result.append("from typing import Union")
    for key, spec in definitions.items():
        shape = render(spec, True)
        if ts:
            result.append("export type " + key + " = " + shape)
        else:
            if spec.get("type") == "object":
                shape = f"TypedDict({key!r}, {shape})"
            result.append(key + " = " + shape)
    return "\n\n".join(result) + "\n"


def products():
    for name, source in [("Service","EchoCore"), ("Worker","Worker")]:
        defs = json.loads((root / (source+".schema.json")).read_text(encoding="utf8"))["$defs"]
        for ts in (False, True):
            yield root / "contracts" / (name + (".ts" if ts else ".py")), declarations(defs, ts)


if __name__ == "__main__":
    for path, output in products():
        path.parent.mkdir(exist_ok=True)
        path.write_text(output, encoding="utf8", newline="\n")
