from roboter import *

def umdrehen():
    for i in range(2):
        rechts()

while not paket_da():
    vor()
nimm()
umdrehen()
while frei():
    vor()
ablegen()
