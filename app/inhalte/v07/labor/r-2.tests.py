def test_pakete():
    """Alle drei Pakete stehen auf den Zielen"""
    pruefe_pakete()

def test_befehl():
    """Du rufst deinen Befehl gehe(schritte) mit verschiedenen Werten auf"""
    import ast, roboter
    baum = list(ast.walk(ast.parse(roboter._pruefung.quelle)))
    eigene = [k for k in baum if isinstance(k, ast.FunctionDef) and k.name == "gehe"]
    if not eigene or len(eigene[0].args.args) != 1:
        fehler("def gehe(schritte): fehlt", tipp="Der Befehl bekommt in der Klammer die Zahl der Schritte.")
    werte = {ast.dump(k.args[0]) for k in baum
             if isinstance(k, ast.Call) and getattr(k.func, "id", "") == "gehe" and k.args}
    if len(werte) < 2:
        fehler("gehe wird nicht mit verschiedenen Werten aufgerufen", tipp="Die Wege sind verschieden lang, zum Beispiel gehe(2) und gehe(4).")

def test_kurz():
    """Höchstens 16 Befehlszeilen"""
    pruefe_zeilen(16)
