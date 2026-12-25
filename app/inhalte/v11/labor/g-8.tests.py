# Wer mehrere Fassungen ausgibt, hat nicht ausgewählt.
def _schiebe(text, k):
    return "".join(z if z == " " else chr((ord(z) - 65 + k) % 26 + 65) for z in text)

def _pruefe(geheim, k, klar):
    pruefe_ausgabe([geheim], woerter=[klar], zusammen=True, bei="Bei %s" % geheim)
    pruefe_ausgabe([geheim], zahlen=[k], zusammen=True, bei="Bei %s" % geheim)
    # Schlüssel und Klartext stehen einmal da, nicht in jeder Runde
    aus = run_program([geheim])
    z = zeilen(aus[run_program.__globals__.get("_NACH_EINGABE", [0])[0]:])
    andere = [a for a in z for i in range(1, 26) if i != k and _schiebe(geheim, -i) in a.upper()]
    if andere:
        fehler("Es erscheint noch eine andere Fassung", ausgabe=andere[0], tipp="Gib erst aus, wenn alle Schlüssel probiert sind.")
    if len(z) != len(set(z)):
        fehler("Dieselbe Zeile erscheint mehrmals", ausgabe=z[-1], tipp="print steht nach der Schleife, ohne Einrückung.")

def test_biene():
    """Schlüssel und Klartext zu HMI FMIRI WYQQX YIFIV HMI AMIWI"""
    _pruefe("HMI FMIRI WYQQX YIFIV HMI AMIWI", 4, "DIE BIENE SUMMT UEBER DIE WIESE")

def test_besen():
    """Schlüssel und Klartext zu HYOH VYMYH MNYBYH CG EYFFYL"""
    _pruefe("HYOH VYMYH MNYBYH CG EYFFYL", 20, "NEUN BESEN STEHEN IM KELLER")

def test_rand():
    """Schlüssel und Klartext zu TFIS HFSOF und zu CDQ SDD HRS EDQSHF"""
    _pruefe("TFIS HFSOF", 1, "SEHR GERNE")
    _pruefe("CDQ SDD HRS EDQSHF", 25, "DER TEE IST FERTIG")
