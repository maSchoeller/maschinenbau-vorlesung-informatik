from roboter import *

# schiebt, solange etwas davor ist: auch gegen die Wand
def zum_anfang():
    links()
    links()
    while frei():
        vor()
    links()

while frei():
    vor()
zum_anfang()
while frei():
    vor()
    vor()
    links()
    while frei() or container_da():
        vor()
    zum_anfang()
