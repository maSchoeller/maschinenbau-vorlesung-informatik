from roboter import *

for reihe in range(3):
    male("blau")
    while frei():
        vor()
        male("blau")
    links()
    links()
    while frei():
        vor()
    links()
    if frei():
        vor()
    links()
