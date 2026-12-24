def test_paket():
    """Das Paket steht wieder auf dem Ziel"""
    pruefe_pakete()

def test_stand():
    """Der Roboter steht am Ende auf dem Ziel"""
    pruefe_position(am_ziel=True)

def test_eigener_befehl():
    """Du hast umdrehen() mit def geschrieben und rufst es auf"""
    import ast, roboter
    baum = list(ast.walk(ast.parse(roboter._pruefung.quelle)))
    if not any(isinstance(k, ast.FunctionDef) and k.name == "umdrehen" for k in baum):
        fehler("def umdrehen(): fehlt", tipp="Dreh nicht direkt, sondern bring dem Roboter den Befehl bei.")
    if not any(isinstance(k, ast.Call) and getattr(k.func, "id", "") == "umdrehen" for k in baum):
        fehler("umdrehen() wird nie aufgerufen", tipp="Zum Aufrufen gehören die Klammern.")
