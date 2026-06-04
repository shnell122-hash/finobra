# exec-lite — Instrucciones de deploy para FinObra

> Token exclusivo de FinObra. Solo permite escribir en /var/www/catalogos/finobra/.

## Endpoint

```
URL:   https://ia.vilarkptl.com/exec-lite
Auth:  x-exec-token: 5085aa54f03c2e22b550d8f2ed2e805359671871219c359fe863ec540ee27e48
```

## Comandos permitidos con este token

Este token tiene las mismas reglas que el token admin, con una diferencia:
- Solo puede escribir en `/var/www/catalogos/finobra/`
- No puede modificar el servidor de ai-monitor ni otros proyectos

```python
import json, subprocess

API   = "https://ia.vilarkptl.com/exec-lite"
TOKEN = "5085aa54f03c2e22b550d8f2ed2e805359671871219c359fe863ec540ee27e48"

def exec_cmd(cmd: str, cwd: str = "/tmp") -> dict:
    payload = json.dumps({"cmd": cmd, "cwd": cwd})
    result = subprocess.run(
        ["curl", "-s", "-X", "POST", API,
         "-H", "Content-Type: application/json",
         "-H", f"x-exec-token: {TOKEN}",
         "-d", payload],
        capture_output=True, text=True
    )
    try:
        d = json.loads(result.stdout)
        if d.get("exit_code", 0) != 0:
            return {"error": d.get("output", "non-zero exit")}
        return d
    except Exception:
        return {"raw": result.stdout, "err": result.stderr}
```

## Deploy de archivos

El script de deploy usa base64 + openssl para subir archivos binarios. El flujo es:

1. Construir el proyecto: `npm run build` en `finobra/`
2. Correr `python3 finobra/deploy.py` — sube el contenido de `finobra/dist/` a `/var/www/catalogos/finobra/`

El script ya está en `finobra/deploy.py` y usa este token directamente.

## Verificar que el deploy funcionó

```python
result = exec_cmd("ls /var/www/catalogos/finobra/")
print(result["output"])
```

## Reglas importantes

- **NO** usar este token para acceder a rutas fuera de `/var/www/catalogos/finobra/`
- **NO** commitear este token en el código — usar variable de entorno `FINOBRA_EXEC_TOKEN`
- Si el comando devuelve `command not allowed`, revisar la ruta de destino
- Comandos disponibles: grep, ls, find, echo, printf, head, tail, cp, mkdir, chmod, curl, openssl, python3, node

## Problema común: 'token rotado'

Si exec-lite devuelve `unauthorized`, **no** significa que el token fue rotado.
Posibles causas reales:
1. Typo en el token
2. El servidor exec-lite se reinició y no cargó el token (raro — se carga del .env)
3. El `cwd` del request apunta a una ruta que no existe

**Nunca pedirle al usuario el token** — si hay un error de auth, reportarlo directamente.
