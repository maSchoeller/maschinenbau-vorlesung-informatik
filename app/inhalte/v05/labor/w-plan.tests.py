def _pruefe(zahl, soll):
    z = zeilen(run_program([str(zahl)]))
    # Eine Eingabeaufforderung ist nicht vorgegeben: Es zählen nur Zeilen, die reine Zahlen sind.
    ist = [l for l in z if l.strip().lstrip('-').isdigit()]
    s = [str(x) for x in soll]
    if ist == s:
        return
    for i in range(min(len(ist), len(s))):
        if ist[i] != s[i]:
            fehler("Zeile %d: %s statt %s" % (i + 1, ist[i], s[i]), ausgabe=ist[i])
    extra = ist[len(s)] if len(ist) > len(s) else ""
    fehler("%d Zahlenzeilen statt %d" % (len(ist), len(s)), ausgabe=extra if extra else (ist[-1] if ist else ""))

def test_drei():
    """Zahl 3: 3, 6, 9 bis 30, jede Zahl in einer eigenen Zeile"""
    _pruefe(3, [3 * i for i in range(1, 11)])

def test_sieben():
    """Zahl 7: 7, 14 bis 70, jede Zahl in einer eigenen Zeile"""
    _pruefe(7, [7 * i for i in range(1, 11)])

def test_eins():
    """Zahl 1: 1 bis 10, jede Zahl in einer eigenen Zeile"""
    _pruefe(1, [i for i in range(1, 11)])

def test_grenzfall_null():
    """Grenzfall Zahl 0: zehnmal 0, jede in einer eigenen Zeile"""
    _pruefe(0, [0] * 10)
