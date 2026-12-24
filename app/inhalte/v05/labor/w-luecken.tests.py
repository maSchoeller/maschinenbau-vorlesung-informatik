# Geprüft werden die Summe und der Durchschnitt (der Durchschnitt ist auf eine Nachkommastelle gerundet, daher die Toleranz).

def _pruefe(eingaben, summe):
    mittel = summe / 7
    pruefe_ausgabe([str(e) for e in eingaben], zahlen=[summe, mittel], toleranz=0.06, zusammen=True,
                   tipps={summe - eingaben[-1]: "Es fehlt ein Tag. Der Stoppwert von range gehört nicht mehr dazu."},
                   bei="Bei den Schritten %s" % ", ".join(str(e) for e in eingaben),
                   beispiel="Woche: %d Schritte, im Schnitt %.1f am Tag" % (summe, mittel))

def test_woche():
    """5000, 7000, 9000, 6000, 8000, 10000, 4000: Summe 49000, im Schnitt 7000.0"""
    _pruefe([5000, 7000, 9000, 6000, 8000, 10000, 4000], 49000)

def test_grenzfall_nullen():
    """Grenzfall siebenmal 0: Summe 0, im Schnitt 0.0"""
    _pruefe([0] * 7, 0)

def test_krumme_werte():
    """6500, 7200, 8100, 5400, 9900, 12000, 3100: Summe 52200, im Schnitt 7457.1"""
    _pruefe([6500, 7200, 8100, 5400, 9900, 12000, 3100], 52200)

def test_nur_letzter_tag():
    """sechsmal 0, dann 7000: Summe 7000, im Schnitt 1000.0, der siebte Tag zählt mit"""
    _pruefe([0, 0, 0, 0, 0, 0, 7000], 7000)
