from roboter import *

# misst rueckwaerts und geht unten in Schlangenlinien
def umdrehen():
    links()
    links()

while frei():
    vor()
umdrehen()
n = 0
while frei():
    vor()
    n = n + 1
while frei_links():
    links()
    vor()
    vor()
    links()
    schritte = n - 1
    while schritte > 0:
        vor()
        schritte = schritte - 1
    umdrehen()
    for i in range(n - 1):
        vor()
