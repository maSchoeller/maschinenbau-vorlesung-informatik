# Geprüft wird die Quersumme in einer Zeile mit dem Wort Quersumme. Die Zahl steht am Ende der Zeile, die eingegebene Zahl davor stört nicht.

def _pruefe(zahl, soll):
    erste = int(str(zahl)[0])
    tipps = {soll - erste: "Eine Ziffer fehlt in deiner Summe. Läuft die Schleife, solange noch Ziffern übrig sind?",
             zahl: "Du gibst die Zahl selbst aus, nicht ihre Quersumme."}
    tipps.pop(soll, None)
    zeile = pruefe_ausgabe([zahl], zahlen=[soll], woerter=["Quersumme"], tipps=tipps,
                           bei="Bei der Zahl %s" % zahl, beispiel="Quersumme: %d" % soll)
    w = zahlen(zeile)
    if soll != zahl:
        w = [x for x in w if x != zahl]
    assert w and w[-1] == soll, "Bei der Zahl %s soll die Quersumme %d am Ende der Zeile stehen.\nDein Programm: „%s“" % (zahl, soll, zeile[:100])

def test_eins_zwei_drei_vier():
    """1234: Quersumme 10"""
    _pruefe(1234, 10)

def test_viermal_neun():
    """9999: Quersumme 36"""
    _pruefe(9999, 36)

def test_einstellig():
    """7: Quersumme 7"""
    _pruefe(7, 7)

def test_grenzfall_null():
    """Grenzfall 0: Quersumme 0, die Schleife läuft nie"""
    _pruefe(0, 0)

def test_nullen_am_ende():
    """1000: Quersumme 1, Nullen am Ende zählen nichts"""
    _pruefe(1000, 1)

def test_achtundneunzigtausend():
    """98765: Quersumme 35"""
    _pruefe(98765, 35)

def test_fuenfstellig_neun():
    """99999: Quersumme 45"""
    _pruefe(99999, 45)
