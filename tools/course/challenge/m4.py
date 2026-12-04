"""30-Day Challenge, Week 3: Make the Cut."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1])); sys.path.insert(0, str(pathlib.Path(__file__).parent))
from days import day, checkpoint
POS = 4
OBJECTIVES = ["Explain the decision and assign the action","Have the overdue hard conversation","Coach instead of rescue, and hand work back"]
LESSONS = [day(n) for n in range(15, 22)] + [checkpoint(3, "15 to 21")]
