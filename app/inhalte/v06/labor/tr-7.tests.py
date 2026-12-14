# Geprüft werden je Zeile Erwachsene und Kinder, die Anzahl und die Kombination mit den meisten Personen, nicht der genaue Satz.

def _soll(budget):
    liste = []
    for e in range(1, 6):
        for k in range(0, 6):
            if e * 9 + k * 4 <= budget:
                liste.append([e, k])
    return liste

def _pruefe(budget):
    soll = _soll(budget)
    zeilen_ = zeilen(run_program([str(budget)]))
    ist = []
    for z in zeilen_:
        zs = zahlen(z)
        if len(zs) >= 2 and not enthaelt(z, "Möglichkeiten") and not enthaelt(z, "Personen"):
            ist.append([int(zs[0]), int(zs[1])])
    if ist != soll:
        fehler("%s passende Kombinationen erwartet, %s ausgegeben oder falsche Reihenfolge" % (len(soll), len(ist)),
               ausgabe=zeilen_[-1] if zeilen_ else "",
               tipp="Je Zeile erst Erwachsene, dann Kinder. Außen Erwachsene von 1 bis 5, innen Kinder von 0 bis 5.")
    anzahl = [zahlen(z) for z in zeilen_ if enthaelt(z, "Möglichkeiten")]
    if not anzahl or not anzahl[-1] or int(anzahl[-1][-1]) != len(soll):
        fehler("Zeile mit Möglichkeiten: %s erwartet" % len(soll), ausgabe=zeilen_[-1] if zeilen_ else "")
    if not soll:
        return
    bestes = soll[0]
    for p in soll:
        if p[0] + p[1] > bestes[0] + bestes[1]:
            bestes = p
    meiste = [zahlen(z) for z in zeilen_ if enthaelt(z, "Personen")]
    if not meiste or [int(x) for x in meiste[-1][:2]] != bestes:
        fehler("Meiste Personen: %s Erwachsene, %s Kinder erwartet" % (bestes[0], bestes[1]),
               ausgabe=zeilen_[-1] if zeilen_ else "",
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
