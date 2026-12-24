from roboter import *

# nur eine Vierteldrehung
def umdrehen():
    links()

while not paket_da():
    vor()
nimm()
umdrehen()
while not am_ziel():
    vor()
ablegen()
