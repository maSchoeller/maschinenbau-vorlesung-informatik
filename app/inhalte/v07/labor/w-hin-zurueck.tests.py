# Geprüft werden die beiden Umrechnungen (Fahrenheit hin, Celsius zurück) und die Entscheidung der Probe, nicht der Wortlaut.

def _pruefe(x, hin, zurueck):
    # Die Zeile „Hin“ zeigt die Fahrenheit-Zahl, die Zeile „Zurück“ wieder die Celsius-Zahl.
    pruefe_ausgabe([x], zeile_mit="Hin", zahlen=[hin], toleranz=0.05, bereich="alles",
                   bei="Bei %s Grad Celsius" % x, beispiel="Hin: %.1f Grad Fahrenheit" % hin)
    pruefe_ausgabe([x], zeile_mit="Zurück", zahlen=[zurueck], toleranz=0.05, bereich="alles",
                   tipps={hin - 32 * 5 / 9: "Die Klammer gehört um f - 32, dann mal 5 durch 9."},
                   bei="Bei %s Grad Celsius" % x, beispiel="Zurück: %.1f Grad Celsius" % zurueck)

def _probe(x):
    # Die Probe muss „stimmt“ melden, auch wenn zurueck wegen der Kommazahlen minimal von x abweicht.
    try:
        pruefe_ausgabe([x], zeile_mit="Probe", woerter=["stimmt"], nicht=["nicht"], bereich="alles",
                       bei="Bei %s Grad Celsius" % x, beispiel="Probe: stimmt")
    except AssertionError as e:
        t = str(e)
        raise AssertionError("Vergleich nach round(…, 2), nicht direkt mit ==." + t)

def test_zwanzig_grad():
    """20 Grad: hin 68.0, zurück 20.0, Probe stimmt"""
    _pruefe(20, 68.0, 20.0)
    _probe(20)

def test_krumme_zahl():
    """18.4 Grad: hin 65.1, zurück 18.4, Probe stimmt (ohne round fiele sie durch)"""
    _pruefe(18.4, 65.1, 18.4)
    _probe(18.4)

def test_ein_grad():
    """1 Grad: hin 33.8, zurück 1.0, Probe stimmt (ohne round fiele sie durch)"""
    _pruefe(1, 33.8, 1.0)
    _probe(1)

def test_negativ():
    """-40 Grad: hin -40.0, zurück -40.0"""
    _pruefe(-40, -40.0, -40.0)

def test_null():
    """Grenzfall 0 Grad: hin 32.0, zurück 0.0"""
    _pruefe(0, 32.0, 0.0)

def test_probe_vergleicht():
    """Die Probe vergleicht wirklich und sagt nicht immer „stimmt“"""
    # nan ist die einzige Zahl, die sich selbst nicht gleicht: Mit ihr muss jede echte Probe „stimmt nicht“ sagen.
    try:
        probe = [z.lower() for z in zeilen(run_program(["nan"])) if "probe" in z.lower()]
    except AssertionError:
        return
    if probe and "nicht" not in probe[-1]:
        fehler("Die Probe sagt immer „stimmt“", tipp="Vergleich zurueck und x mit if und else.")
