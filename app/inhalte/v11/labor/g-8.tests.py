# daneben: die Fassung mit einem Schlüssel zu wenig. Wer alle 25 ausgibt, hat nicht ausgewählt.
def _pruefe(geheim, k, klar, daneben):
    pruefe_ausgabe([geheim], woerter=[klar], nicht=[daneben], zusammen=True, bei="Bei %s" % geheim)
    pruefe_ausgabe([geheim], zahlen=[k], zusammen=True, bei="Bei %s" % geheim)

def test_biene():
    """Schlüssel und Klartext zu HMI FMIRI WYQQX YIFIV HMI AMIWI"""
    _pruefe("HMI FMIRI WYQQX YIFIV HMI AMIWI", 4, "DIE BIENE SUMMT UEBER DIE WIESE", "EJF CJFOF TVNNU VFCFS EJF XJFTF")

def test_besen():
    """Schlüssel und Klartext zu HYOH VYMYH MNYBYH CG EYFFYL"""
    _pruefe("HYOH VYMYH MNYBYH CG EYFFYL", 20, "NEUN BESEN STEHEN IM KELLER", "OFVO CFTFO TUFIFO JN LFMMFS")
