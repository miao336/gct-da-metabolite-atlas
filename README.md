# DBGC-gat Metabolite–Disease Atlas

SMDD is temporarily hidden from the query interface. Its data files are retained for restoration. Only the Full benchmark dataset is currently loaded.

An English-only static query website with separate Full benchmark and SMDD datasets. Select a dataset in the header, then search diseases and metabolites by name or database ID. Results support ranking, network and score-distribution views, filters, and CSV export.

| Dataset | Diseases | Metabolites | Prediction scores | Known-association records |
| --- | ---: | ---: | ---: | --- |
| Full benchmark dataset | 265 | 2,315 | 613,475 | 4,763 supplied records |
| SMDD | 205 | 876 | 179,580 | Not supplied |

SMDD scores are imported from `prediction_metabolite_disease_matrix.xlsx`. Metadata indices in `disease_metadata.csv` and `metabolite_metadata.csv` determine the matching matrix columns and rows. Column `disease_205` is excluded at the data owner's request. Float64 values preserve the supplied Excel scores. SMDD has no known-association label table, so its record status is displayed as “Not supplied”.

The two datasets have independent catalogs and scores. Changing the selector clears the prior query and filters. CSV and SVG exports include the selected dataset in their filenames, and CSV rows identify their dataset.

To open locally, keep all files together and open `index.html` in a browser. GitHub Pages serves the root of the `main` branch. Direct links may use `#dataset=main` or `#dataset=smdd`.
