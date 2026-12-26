from bauteil3d import _pruefe_szene, zylinder

def test_treppe():
    """Sechs Säulen, von links nach rechts 60, 50, 40, 30, 20 und 10 mm hoch"""
    run_program([])
    _pruefe_szene([(zylinder(20, 60 - 10 * i), 25 * i, 0, 0) for i in range(6)], fehler,
                  tipp="Links bei x = 0 steht die Säule mit 60 mm. Der Abstand bleibt 25 mm.")
