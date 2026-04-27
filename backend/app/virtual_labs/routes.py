from fastapi import APIRouter
from .simulator import simulate_pcr
from .evaluator import evaluate_result

router = APIRouter()

@router.post("/pcr")
def pcr_lab(temperature: int, cycles: int):
    result = simulate_pcr(temperature, cycles)
    feedback = evaluate_result(result)
    return {
        "result": result,
        "feedback": feedback
    }
