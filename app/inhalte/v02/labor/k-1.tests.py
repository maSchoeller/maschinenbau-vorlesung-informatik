# Geprüft werden Ergebnis und Aussage, nicht der Wortlaut: wer gewinnt (zuerst genannt) und der Abstand in Sekunden (± 0.01).

def _pruefe(vorsprung, anna, ben, abstand, gewinner):
    verlierer = "Ben" if gewinner == "Anna" else "Anna"
    beispiel = "%s gewinnt, %.2f Sekunden vor %s" % (gewinner, abstand, verlierer)
    # typischer Fehler: den Vorsprung nicht abgezogen
    ohne = abs(100 / anna - 100 / ben)
    pruefe_ausgabe([vorsprung, anna, ben], zahlen=[abstand], zuerst=[gewinner, verlierer],
                   tipps={ohne: "Du hast den Vorsprung nicht berücksichtigt. Anna muss nur (100 minus Vorsprung) Meter laufen."},
                   bei="Bei %s m Vorsprung, Anna mit %s m/s und Ben mit %s m/s" % (vorsprung, anna, ben), beispiel=beispiel)

def test_beispiel():
    """10 m Vorsprung, Anna 4 m/s, Ben 5 m/s: Ben gewinnt mit 2.50 Sekunden Abstand"""
    _pruefe(10, 4, 5, 2.50, "Ben")

def test_schneller_verliert():
    """30 m Vorsprung, Anna 4 m/s, Ben 5 m/s: Anna gewinnt mit 2.50 Sekunden Abstand"""
    _pruefe(30, 4, 5, 2.50, "Anna")

def test_grenzfall():
    """Grenzfall: 20 m Vorsprung, Anna 4 m/s, Ben 5 m/s, beide gleichzeitig: Anna gewinnt, Abstand 0.00 Sekunden"""
    _pruefe(20, 4, 5, 0.00, "Anna")

def test_ohne_vorsprung():
    """0 m Vorsprung, Anna 5 m/s, Ben 4 m/s: Anna gewinnt mit 5.00 Sekunden Abstand"""
    _pruefe(0, 5, 4, 5.00, "Anna")

def test_grosser_vorsprung():
    """50 m Vorsprung, Anna 2 m/s, Ben 8 m/s: Ben gewinnt mit 12.50 Sekunden Abstand"""
    _pruefe(50, 2, 8, 12.50, "Ben")
