from typing import Dict
import json
import math


class CropRatioCalculator:

    def get_crop_ratio(self, crop_ratios: Dict[str, int], total_plots: int) -> Dict[str, int]:
        total_ratio = sum(crop_ratios.values())
        ratio_avg = total_plots / total_ratio   
        return {crop: math.floor(ratio_avg * ratio) for crop, ratio in crop_ratios.items()}

    def fix_ratio(self, crop_ratios: Dict[str, int], total_plots: int) -> Dict[str, int]:
        _crop_ratios = crop_ratios.copy()
        _crop_ratios = dict(sorted(_crop_ratios.items(), key=lambda x: x[1], reverse=True))
        sum_ratios = sum(_crop_ratios.values())
        diff = total_plots - sum_ratios
        while diff > 0:
            for crop, ratio in _crop_ratios.items():
                _crop_ratios[crop] += 1
                diff -= 1
                if diff == 0:
                    break
        return _crop_ratios

    def convert_string_to_time(self, time_string: str) -> int:
        minutes, seconds = time_string.split(":")
        return int(minutes) + int(seconds) / 60
