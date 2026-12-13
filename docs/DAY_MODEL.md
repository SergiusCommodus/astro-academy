# Daily session data model
One JSON file per day in content/days/dayNN.json. Order of the session: word, drill, concept, combined task.
Fields: id, day, theme, word{term,pos,definition,example}, drill{title,instructions,seconds},
concept{subject: math|science|finance|stock, title,explanation,check{question,options,answer}},
business{kind: business|ai, title,explanation,check{...}}, combined{title,instructions}.
Validated by scripts/validate-content.mjs (run by npm test).
