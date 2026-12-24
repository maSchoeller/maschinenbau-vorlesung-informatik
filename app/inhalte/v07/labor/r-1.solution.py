from roboter import *

def umdrehen():
    links()
    links()

while not paket_da():
    vor()
nimm()
umdrehen()
while not am_ziel():
    vor()
ablegen()
