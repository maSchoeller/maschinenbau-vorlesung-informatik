from roboter import *

def gehe(schritte):
    n = 0
    while n < schritte:
        vor()
        n = n + 1

def bringen():
    nimm()
    gehe(1)
    ablegen()

gehe(2)
bringen()
gehe(4)
bringen()
gehe(2)
bringen()
