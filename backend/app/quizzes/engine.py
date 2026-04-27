import random
import string

def generate_quiz_code():
    return "BIO" + "".join(random.choices(string.digits, k=4))
