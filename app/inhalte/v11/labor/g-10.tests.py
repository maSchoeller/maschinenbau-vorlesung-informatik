# Verglichen wird je Schlüssel die Zahl und die Fassung, nicht der Satz drumherum.
def _schiebe(text, k):
    return "".join(z if z == " " else chr((ord(z) - 65 + k) % 26 + 65) for z in text)

def _pruefe(geheim):
    aus = run_program([geheim])
    zl = zeilen(aus[run_program.__globals__.get("_NACH_EINGABE", [0])[0]:])
    if not zl:
        fehler("Es wird nichts ausgegeben", tipp="Gib jede Fassung mit print aus.")
    if len(zl) > 60:
        fehler("Es erscheinen %d Zeilen statt 25 Fassungen" % len(zl), tipp="print steht nach der inneren Schleife: Erst ist die Fassung fertig, dann gibst du sie aus.")
    def da(k, fassung):
        return any(fassung in z.upper() and k in zahlen(z) for z in zl)
    for k in (0, 26):
        if da(k, geheim):
            fehler("Schlüssel %d ist einer zu viel" % k, ausgabe=[z for z in zl if geheim in z.upper() and k in zahlen(z)][0], tipp="Gefragt sind die Schlüssel von 1 bis 25.")
    for k in range(1, 26):
        soll = _schiebe(geheim, -k)
        if da(k, soll):
            if k > 1 and any(soll in z.upper() and _schiebe(geheim, 1 - k) in z.upper() for z in zl):
                fehler("In der Zeile für Schlüssel %d steht auch die Fassung davor" % k, tipp="Jede Fassung beginnt wieder als leerer Text.")
            continue
        if da(1, _schiebe(geheim, 1)):
            fehler("Du hast nach vorn geschoben", tipp="Zum Entschlüsseln geht es zurück.")
        if any(soll in z.upper() for z in zl):
            fehler("Bei der Fassung %s fehlt der Schlüssel %d davor" % (soll, k), tipp="Gib in derselben Zeile den Schlüssel und die Fassung aus.")
        if " " in soll and any(soll.replace(" ", "") in z.upper() for z in zl):
            fehler("Die Leerzeichen fehlen", ausgabe=zl[min(k, len(zl)) - 1], tipp="Leerzeichen bleiben stehen. Häng sie unverändert an.")
        if any("".join(chr((ord(z) - 65 - k) % 26 + 65) for z in geheim) in z.upper() for z in zl):
            fehler("Die Leerzeichen sind mitverschoben", ausgabe=zl[min(k, len(zl)) - 1], tipp="Ein Leerzeichen verschiebst du nicht, du hängst es unverändert an.")
        fehler("Die Fassung für Schlüssel %d fehlt" % k, ausgabe=zl[min(k, len(zl)) - 1], tipp="Jeder Schlüssel von 1 bis 25 braucht seine Fassung. Sie beginnt jedes Mal wieder leer.")

def test_kurz():
    """HMI FMIRI: alle 25 Fassungen mit ihrem Schlüssel"""
    _pruefe("HMI FMIRI")

def test_umlauf():
    """ABC XYZ: Vor A geht es bei Z weiter"""
    _pruefe("ABC XYZ")
