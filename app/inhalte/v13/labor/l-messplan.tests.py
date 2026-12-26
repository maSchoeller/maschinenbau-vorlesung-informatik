# Geprüft wird der Mittelwert, und dass er nur einmal erscheint.
import re

def _pruefe(werte, soll):
    pruefe_ausgabe([len(werte)] + list(werte), zahlen=[soll], toleranz=0.006,
                   tipps={werte[-1]: "Das ist der letzte Durchmesser. Gesucht ist der Mittelwert aller Werte.",
                          sum(werte): "Das ist erst die Summe aller Werte."} if len(werte) > 1 else {},
                   bei="Bei den Durchmessern %s" % werte)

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
    """4 Messungen 20.1, 19.9, 20.0, 20.2: Mittelwert 20.05"""
    _pruefe([20.1, 19.9, 20.0, 20.2], 20.05)

def test_grenzfall_eine_messung():
    """Grenzfall 1 Messung 12.5: Mittelwert 12.5"""
    _pruefe([12.5], 12.5)

def test_zwei_messungen():
    """2 Messungen 8.0 und 9.0: Mittelwert 8.5"""
    _pruefe([8.0, 9.0], 8.5)

def test_acht_messungen():
    """8 Messungen von 50 bis 57: Mittelwert 53.5"""
    _pruefe([50, 51, 52, 53, 54, 55, 56, 57], 53.5)

def test_einmal():
    """Der Mittelwert erscheint nur einmal, am Ende"""
    _einmal([50, 51, 52, 53, 54, 55, 56, 57])
