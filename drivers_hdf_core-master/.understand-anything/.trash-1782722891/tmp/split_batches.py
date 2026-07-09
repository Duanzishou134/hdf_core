import json
import os

project_root = "D:/driver/drivers_hdf_core-master"
dispatch_path = os.path.join(project_root, ".understand-anything/tmp/dispatch-group-1.json")
tmp_dir = os.path.join(project_root, ".understand-anything/tmp")

with open(dispatch_path, 'r', encoding='utf-8') as f:
    dispatch = json.load(f)

for batch in dispatch['batches']:
    batch_index = batch['batchIndex']
    input_data = {
        "projectRoot": project_root,
        "batchFiles": batch['files'],
        "batchImportData": batch['batchImportData'],
        "neighborMap": batch.get('neighborMap', {})
    }
    output_path = os.path.join(tmp_dir, f"ua-file-analyzer-input-{batch_index}.json")
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(input_data, f, indent=2)
    print(f"Created input for batch {batch_index}")

print("Done!")
