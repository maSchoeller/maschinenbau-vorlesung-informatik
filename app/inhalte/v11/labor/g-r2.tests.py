def test_ohne_abbruch():
    """Der Roboter fährt ohne anzustoßen"""
    pruefe_ohne_abbruch()

def test_botschaft():
    """Am Ende steht in jedem Lager die entschlüsselte Botschaft da"""
    pruefe_ohne_abbruch()
    lager = run_program.__globals__
    for lauf in fahrten():
        lager["_WELT"][0] = lauf.nr
        try:
            text = run_program([])
        finally:
            lager["_WELT"][0] = 0
        soll = "".join(chr((ord(t) - 68) % 26 + 65) for ort, t in sorted(lauf.start.schilder.items()))
        z = zeilen(text)
        if not z:
            lauf.fehler("Es wird nichts ausgegeben.")
        elif len(z) > 2:
            lauf.fehler("Es erscheinen %d Zeilen." % len(z), tipp="Gib erst aus, wenn der Gang zu Ende ist.")
        elif not z[-1].upper().replace(" ", "").endswith(soll):
            lauf.fehler("Die Botschaft %s wurde erwartet, ausgegeben wurde: %s" % (soll, z[-1]))
