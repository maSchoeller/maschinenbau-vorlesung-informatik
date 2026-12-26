# Die Datei wird vor jedem Lauf neu geschrieben: Geprüft werden Zahl der Gäste und Kosten, nicht der Wortlaut.
def _datei(name, werte):
    with open(name, "w", encoding="utf-8") as d:
        for w in werte:
            d.write(str(w) + "\n")

def _pruefe(namen):
    _datei("gaeste.txt", namen)
    n = len(namen)
    pruefe_ausgabe(zahlen=[n, 4 * n], zusammen=True, ungeordnet=True,
                   tipps={n + 1: "Das ist einer zu viel. Mit welcher Zahl beginnt anzahl?"})

def test_liste():
    """Die Liste mit 11 Namen: 11 Gäste, 44 Euro"""
    _pruefe(["Mila", "Jonas", "Aylin", "Finn", "Carla", "Deniz", "Emma", "Hamza", "Greta", "Luca", "Ida"])

def test_drei():
    """Eine Liste mit 3 Namen: 3 Gäste, 12 Euro"""
    _pruefe(["Noah", "Lina", "Emre"])

def test_leer():
    """Grenzfall leere Datei: 0 Gäste, 0 Euro"""
    _pruefe([])
