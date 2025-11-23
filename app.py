from flask import Flask, render_template, request, jsonify
from typing import Dict, List
from CropRatioCalculator import CropRatioCalculator
import json

app = Flask(__name__)
calculator = CropRatioCalculator()


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/crops', methods=['GET'])
def get_crops():
    crops = []
    try:
        with open('crops.ndjson', 'r', encoding='utf-8') as f:
            for line in f:
                line = line.strip()
                if line:
                    crops.append(json.loads(line))
        return jsonify(crops)
    except FileNotFoundError:
        return jsonify({'error': 'Crops file not found'}), 404
    except json.JSONDecodeError as e:
        return jsonify({'error': f'Error parsing crops file: {str(e)}'}), 500


@app.route('/calculate', methods=['POST'])
def calculate():
    data = request.get_json()
    
    if not data or 'crops' not in data or 'plots' not in data:
        return jsonify({'error': 'Invalid request data'}), 400
    
    crops = data['crops']
    plot_sizes = data['plots']
    
    # Calculate total plots
    total_plots = calculate_total_plots(plot_sizes)
    
    # Convert time strings to ratios
    crop_ratios = {}
    for crop_name, time_string in crops.items():
        if time_string:
            ratio = calculator.convert_string_to_time(time_string)
            crop_ratios[crop_name] = ratio
    
    if not crop_ratios:
        return jsonify({'error': 'No valid crops provided'}), 400
    
    # Get initial crop ratio distribution
    initial_ratios = calculator.get_crop_ratio(crop_ratios, total_plots)
    
    # Fix the ratio to ensure it sums to total_plots
    final_ratios = calculator.fix_ratio(initial_ratios, total_plots)
    
    return jsonify({'results': final_ratios, 'total_plots': total_plots})


def calculate_total_plots(plot_sizes: Dict[str, int]) -> int:
    fourby = plot_sizes.get("4x4", 0)
    threeby = plot_sizes.get("3x3", 0)
    twoby = plot_sizes.get("2x2", 0)
    oneby = plot_sizes.get("1x1", 0)
    return fourby * 16 + threeby * 9 + twoby * 4 + oneby * 1


if __name__ == '__main__':
    app.run(debug=True)

