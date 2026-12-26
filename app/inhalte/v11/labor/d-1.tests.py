# Geprüft werden erst die Türme in 3D, dann die ausgegebenen Nummern, nicht der genaue Satz.
from bauteil3d import _pruefe_szene, quader

def _nummern(name):
    return [(i, ord(z) - 64) for i, z in enumerate(name) if z != " "]

def _bau(name):
    run_program([name])
    _pruefe_szene([(quader(16, 16, 4 * n), 20 * i, 0, 0) for i, n in _nummern(name)], fehler,
                  bei="Bei %s" % name,
                  tipp="Schreib dir für jeden Buchstaben auf, welche Nummer er im Alphabet hat und bei welchem x sein Turm steht.")

def _ausgabe(name):
    aus = run_program([name])
    zl = [z for z in zeilen(aus[run_program.__globals__.get("_NACH_EINGABE", [0])[0]:]) if not z.startswith("3D-Vorschau")]
    ist = [x for z in zl for x in zahlen(z)]
    soll = [n for i, n in _nummern(name)]
    if ist != soll:
        fehler("Bei %s: Die Nummern %s wurden erwartet" % (name, ", ".join(str(n) for n in soll)),
               ausgabe=" | ".join(zl), tipp="Gib zu jedem Buchstaben genau seine Nummer im Alphabet aus, A ist 1.")

def test_bau():
    """ADA: Die Türme stehen richtig"""
    _bau("ADA")

def test_bau_rand():
    """AZ: der niedrigste und der höchste Turm"""
    _bau("AZ")

def test_bau_luecke():
    """AL BO: Beim Leerzeichen bleibt eine Lücke"""
    _bau("AL BO")

def test_nummern():
    """Zu ADA und AL BO werden die Nummern im Alphabet ausgegeben"""
    _ausgabe("ADA")
    _ausgabe("AL BO")
