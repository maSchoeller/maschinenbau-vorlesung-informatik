# Geprüft werden der Mittelwert mit genau zwei Nachkommastellen, die Einheit (mm oder Millimeter, auch in einer anderen Zeile)
# und dass er nur einmal erscheint, nicht der Wortlaut.
import re

def _pruefe(werte, soll):
    eingaben = [len(werte)] + list(werte)
    zeile = pruefe_ausgabe(eingaben, zahlen=[soll], toleranz=0.006,
                           tipps={werte[-1]: "Das ist der letzte Durchmesser. Gesucht ist der Mittelwert aller Werte.",
                                  sum(werte): "Das ist erst die Summe aller Werte."} if len(werte) > 1 else {},
                           bei="Bei den Durchmessern %s" % werte)
    soll_text = "%.2f" % soll
    if not re.search(r"(?<![\d.])%s(?!\d)" % re.escape(soll_text), zeile.replace(",", ".")):
        fehler("Der Mittelwert hat nicht zwei Nachkommastellen", ausgabe=zeile, tipp="Zwei Nachkommastellen, zum Beispiel mit :.2f.")
    alles = pruefe_ausgabe(eingaben, zahlen=[soll], toleranz=0.006, zusammen=True)
    if not re.search(r"mm\b|millimeter", alles, re.I):
        fehler("Die Einheit mm fehlt", ausgabe=zeile)

def _einmal(werte):
    # Bei acht Messungen: Steht die Ausgabe im Rumpf einer Schleife, erscheinen mindestens acht Zeilen mit Kommazahlen.
    text = _run_program([str(e) for e in [len(werte)] + list(werte)])
    viele = [z for z in _zeilen(text) if re.search(r"\d[.,]\d", z)]
    if not viele:
        fehler("Der Mittelwert fehlt", ausgabe="")
    if len(viele) >= len(werte):
        fehler("%d Zeilen mit Zahlen statt einer" % len(viele), ausgabe=viele[0],
               tipp="Der Mittelwert erscheint einmal. Gehört die Ausgabe in die Schleife oder danach?")

def test_vier_bolzen():
    """4 Messungen 20.1, 19.9, 20.0, 20.2: Mittel 20.05 mm"""
    _pruefe([20.1, 19.9, 20.0, 20.2], 20.05)

def test_grenzfall_eine_messung():
    """Grenzfall 1 Messung 12.5: Mittel 12.50 mm"""
    _pruefe([12.5], 12.5)

def test_zwei_messungen():
    """2 Messungen 8.0 und 9.0: Mittel 8.50 mm"""
    _pruefe([8.0, 9.0], 8.5)

def test_drei_messungen():
    """3 Messungen 10, 10, 11: Mittel 10.33 mm"""
    _pruefe([10, 10, 11], 10.33)

def test_acht_messungen():
    """8 Messungen von 50 bis 57: Mittel 53.50 mm"""
    _pruefe([50, 51, 52, 53, 54, 55, 56, 57], 53.5)

def test_einmal():
    """Der Mittelwert erscheint nur einmal, am Ende"""
    _einmal([50, 51, 52, 53, 54, 55, 56, 57])
