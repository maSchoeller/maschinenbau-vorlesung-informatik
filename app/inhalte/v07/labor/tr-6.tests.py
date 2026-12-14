# Geprüft werden die beiden Beträge mit zwei Nachkommastellen und die Entscheidung in der letzten Zeile.

def _pruefe(kwh, pa, ga, pb, gb, a, b, entscheidung):
    z = zeilen(run_program([str(kwh), str(pa), str(ga), str(pb), str(gb)]))
    letzte = z[-1] if z else ""
    woerter = " ".join(z).replace(":", " ").split()
    for tarif, betrag in (("A", a), ("B", b)):
        if betrag not in woerter:
            fehler("Betrag Tarif %s: %s Euro fehlt" % (tarif, betrag), ausgabe=letzte,
                   tipp="Beide Beträge mit zwei Nachkommastellen ausgeben, z. B. :.2f.")
    if entscheidung.lower() not in letzte.lower():
        fehler("In der letzten Zeile fehlt „%s“" % entscheidung, ausgabe=letzte,
               tipp="Runde beide Beträge mit round(…, 2), bevor du sie vergleichst.")

def test_a_guenstiger():
    """3000 kWh: A 1020.00, B 1110.00, A ist günstiger"""
    _pruefe(3000, 0.3, 120, 0.35, 60, "1020.00", "1110.00", "A ist günstiger")

def test_b_guenstiger():
    """1000 kWh: A 450.00, B 430.00, B ist günstiger"""
    _pruefe(1000, 0.4, 50, 0.35, 80, "450.00", "430.00", "B ist günstiger")

def test_grenzfall_gleich():
    """Grenzfall 1500 kWh: beide 480.00, Gleich teuer (ohne round ist das falsch)"""
    _pruefe(1500, 0.28, 60, 0.31, 15, "480.00", "480.00", "Gleich teuer")
