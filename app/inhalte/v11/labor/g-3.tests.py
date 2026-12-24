import hashlib

def _schiebe(text, k):
    return "".join(z if z == " " else chr((ord(z) - 65 + k) % 26 + 65) for z in text)

def _passt(text):
    return hashlib.sha256(text.encode()).hexdigest().startswith("ebd07cbc2600eb55")

def test_schluessel():
    """In gefunden steht der Schlüssel, mit dem die Nachricht lesbar wird"""
    g = globals().get("gefunden")
    if isinstance(g, str):
        fehler("In gefunden steht ein Text statt einer Zahl", tipp="Schreib die Zahl ohne Anführungszeichen.")
    if not isinstance(g, int) or g == 0:
        fehler("In gefunden steht noch kein Schlüssel", tipp="Lies die Ausgabe und trag die Zahl davor ein.")
    if g < 0:
        fehler("In gefunden steht eine negative Zahl", tipp="Trag den Schlüssel als Zahl von 1 bis 25 ein, ohne Minus.")
    geheim = "HPC OLD WTPDE VLYY ACZRCLXXTPCPY"
    if not _passt(_schiebe(geheim, -g)):
        tipp = "Lies die 25 Fassungen: Nur eine ergibt deutsche Wörter."
        if _passt(_schiebe(geheim, g)):
            tipp = "Du hast nach vorn geschoben. Zum Entschlüsseln geht es zurück."
        fehler("Mit %d wird die Nachricht nicht lesbar" % g, tipp=tipp)
    # 25 Fassungen, nicht eine Zeile nach jedem Zeichen
    n = len(zeilen(run_program([])))
    if n > 60:
        fehler("Es erscheinen %d Zeilen statt 25 Fassungen" % n, tipp="print steht nach der inneren Schleife: Erst ist die Fassung fertig, dann gibst du sie aus.")
