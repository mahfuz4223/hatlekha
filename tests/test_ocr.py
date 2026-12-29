import numpy as np
from hatlekha import BanglaOCR
from hatlekha.ocr import dec, enc

def test_blank_page():
    assert BanglaOCR().page(np.full((400, 600), 255, 'u1')) == ''

def test_letter_order():
    assert dec(enc('বাংলা হাতের লেখা কৌশল')) == 'বাংলা হাতের লেখা কৌশল'
