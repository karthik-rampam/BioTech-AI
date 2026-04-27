def simulate_pcr(temperature: int, cycles: int):
    if temperature < 55 or temperature > 95:
        return "PCR failed due to incorrect temperature."

    if cycles < 20:
        return "Very little DNA is copied."

    if cycles > 40:
        return "Too many cycles can damage DNA."

    return "PCR successful. DNA is amplified properly."
