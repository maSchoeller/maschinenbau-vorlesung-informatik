# Geprüft wird die Zahl der Faltungen, der Satz ist frei.

def _pruefe(hoehe, soll):
    pruefe_ausgabe([hoehe], zahlen=[soll], bei="Bei %s m Höhe" % hoehe, beispiel="%d Mal falten" % soll,
                   tipps={soll + 1: "Du zählst eine Faltung zu viel.", soll - 10: "Prüf die Einheiten: Die Dicke ist in Millimetern."})

def test_hundert():
    """Höhe 100 m: die Zahl der Faltungen stimmt"""
    _pruefe(100, 20)

def test_ein_meter():
    """Höhe 1 m: die Zahl der Faltungen stimmt"""
    _pruefe(1, 14)

def test_eiffelturm():
    """Höhe 324 m: die Zahl der Faltungen stimmt"""
    _pruefe(324, 22)

def test_mond():
    """Bis zum Mond, 384400000 m: die Zahl der Faltungen stimmt"""
    _pruefe(384400000, 42)
