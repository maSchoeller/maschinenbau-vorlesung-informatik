# Geprüft werden je Zeile Erwachsene, Kinder und Preis, wenn er dasteht, die Anzahl und die Kombination mit den meisten Personen, nicht der genaue Satz.

def _soll(budget):
    liste = []
    for e in range(1, 6):
        for k in range(0, 6):
            if e * 9 + k * 4 <= budget:
                liste.append([e, k])
    return liste

def _pruefe(budget):
    soll = _soll(budget)
    text = run_program([str(budget)])
    alle = [z for z in zeilen(text[run_program.__globals__.get("_NACH_EINGABE", [0])[0]:]) if zahlen(z)]
    letzte = alle[-1] if alle else ""
    # Die Zeile mit der Anzahl trennt die Kombinationen davor von der größten danach.
    stellen = [i for i, z in enumerate(alle) if enthaelt(z, ("Möglichkeit", "Anzahl"))]
    if not stellen:
        fehler("Die Zeile mit der Anzahl fehlt", ausgabe=letzte, tipp="Zum Beispiel Möglichkeiten: %s" % len(soll))
    if len(stellen) > 1:
        fehler("Die Anzahl erscheint %s-mal statt einmal" % len(stellen), ausgabe=alle[stellen[0]], tipp="Gib sie erst nach beiden Schleifen aus.")
    vorher, anzahl, danach = alle[:stellen[0]], alle[stellen[0]], alle[stellen[0] + 1:]
    paare = [z for z in vorher if len(zahlen(z)) >= 2]
    ist = [[int(x) for x in zahlen(z)[:2]] for z in paare]
    if ist != soll:
        if sorted(ist) == sorted(soll):
            fehler("Die Reihenfolge der Kombinationen stimmt nicht", ausgabe=paare[1] if len(paare) > 1 else letzte,
                   tipp="Erst alle mit 1 Erwachsenen, dann alle mit 2. In jeder Zeile stehen zuerst die Erwachsenen.")
        fehler("%s passende Kombinationen erwartet, %s ausgegeben" % (len(soll), len(ist)) if len(ist) != len(soll) else "Nicht alle Kombinationen stimmen",
               ausgabe=paare[-1] if paare else letzte,
               tipp="1 bis 5 Erwachsene, 0 bis 5 Kinder. In jeder Zeile stehen zuerst die Erwachsenen.")
    for z, (e, k) in zip(paare, soll):
        if len(zahlen(z)) > 2 and e * 9 + k * 4 not in zahlen(z)[2:]:
            fehler("Der Preis stimmt nicht, es sind %s Euro" % (e * 9 + k * 4), ausgabe=z)
    if len(soll) not in zahlen(anzahl):
        fehler("%s Möglichkeiten erwartet" % len(soll), ausgabe=anzahl)
    if not soll:
        if danach:
            fehler("Nach der Anzahl kommt hier nichts mehr", ausgabe=danach[-1], tipp="Passt keine Kombination, gibt es auch keine mit den meisten Personen.")
        return
    bestes = soll[0]
    for p in soll:
        if p[0] + p[1] > bestes[0] + bestes[1]:
            bestes = p
    if not danach or [int(x) for x in zahlen(danach[-1])[:2]] != bestes:
        fehler("Meiste Personen: %s Erwachsene, %s Kinder erwartet" % (bestes[0], bestes[1]), ausgabe=letzte,
               tipp="Bei gleich vielen Personen zählt die zuerst gefundene Kombination.")

def test_grenzfall_passt_genau():
    """Grenzfall 17 Euro: 1 Erwachsener mit 2 Kindern passt genau"""
    _pruefe(17)

def test_dreissig():
    """30 Euro: 11 Möglichkeiten"""
    _pruefe(30)

def test_gleichstand():
    """43 Euro: zwei Kombinationen mit 7 Personen, die erste zählt"""
    _pruefe(43)

def test_nur_eine():
    """9 Euro: nur 1 Erwachsener ohne Kinder"""
    _pruefe(9)

def test_nichts():
    """Grenzfall 8 Euro: 0 Möglichkeiten"""
    _pruefe(8)

def test_grenzfall_alle():
    """65 Euro: alle 30 Kombinationen passen, auch 5 Erwachsene mit 5 Kindern"""
    _pruefe(65)
