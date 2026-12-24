# wortlaut: die Bitfolge selbst ist das Ergebnis
def _pruefe(text, k, soll):
    pruefe_ausgabe([text, k], woerter=[soll], bei="Bei %s und %s" % (text, k))

def test_vier():
    """1011 und 0110 ergeben 1101"""
    _pruefe("1011", "0110", "1101")

def test_acht():
    """01000001 und 00001101 ergeben 01001100"""
    _pruefe("01000001", "00001101", "01001100")

def test_zurueck():
    """Noch einmal mit demselben Schlüssel: 01001100 wird 01000001"""
    _pruefe("01001100", "00001101", "01000001")
