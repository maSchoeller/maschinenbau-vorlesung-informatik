def _pruefe(geheim, k, klar):
    pruefe_ausgabe([geheim], woerter=[klar], zusammen=True, bei="Bei %s" % geheim)
    pruefe_ausgabe([geheim], zahlen=[k], zusammen=True, bei="Bei %s" % geheim)

def test_biene():
    """Schlüssel und Klartext zu HMI FMIRI WYQQX YIFIV HMI AMIWI"""
    _pruefe("HMI FMIRI WYQQX YIFIV HMI AMIWI", 4, "DIE BIENE SUMMT UEBER DIE WIESE")

def test_besen():
    """Schlüssel und Klartext zu HYOH VYMYH MNYBYH CG EYFFYL"""
    _pruefe("HYOH VYMYH MNYBYH CG EYFFYL", 20, "NEUN BESEN STEHEN IM KELLER")
