# Content

`content.xlsx` is a copy of the content sheet the owner edits. The four JSON files are generated from it:

    python3 scripts/sheet_to_json.py content/content.xlsx content/

Do not edit the JSON by hand. Change the sheet, download it as .xlsx, replace `content.xlsx`, and run the script.

IDs link the files together: a question's `links` name tasks or rules, a task's `triggered_by` names
questions or rules, and a document's `related_task` names a task.
