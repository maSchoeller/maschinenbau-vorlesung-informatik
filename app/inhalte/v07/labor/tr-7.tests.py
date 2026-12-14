# Geprüft werden Personenzahl und Betrag (in dieser Reihenfolge) mit zwei Nachkommastellen, nicht der genaue Satz.

def _pruefe(alter, betrag):
    eingaben = [len(alter)] + alter
    zeile = pruefe_ausgabe(eingaben, zahlen=[len(alter), betrag], bei="Bei den Altern %s" % ", ".join(str(a) for a in alter),
                           beispiel="Personen: %s, zu zahlen: %.2f Euro" % (len(alter), betrag))
    text = "%.2f" % betrag
    if text not in zeile.replace(":", " ").replace(",", " ").split():
        fehler("Betrag nicht mit zwei Nachkommastellen", ausgabe=zeile, tipp="Formatiere die Zahl mit zwei Nachkommastellen, z. B. :.2f im f-String.")

def test_grenzfaelle_alter():
    """Grenzfälle 5, 6, 17, 18: 14.00 Euro"""
    _pruefe([5, 6, 17, 18], 14.00)

def test_grenzfall_zehn():
    """Grenzfall 10 Erwachsene: mit 10 % Rabatt 72.00 Euro"""
    _pruefe([30] * 10, 72.00)

def test_neun_ohne_rabatt():
    """9 Erwachsene: kein Rabatt, 72.00 Euro"""
    _pruefe([30] * 9, 72.00)

def test_klasse():
    """11 Kinder von 12 Jahren: 29.70 Euro"""
    _pruefe([12] * 11, 29.70)

def test_kleines_kind():
    """1 Kind von 3 Jahren: 0.00 Euro"""
    _pruefe([3], 0.00)
