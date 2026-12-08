# DBGC-gat Metabolite–Disease Atlas

English query website with independent Full benchmark and SMDD data, scores, record filters, network views and CSV export.

Full benchmark: 265 diseases, 2,315 metabolites and 613,475 original scores.
SMDD: 205 diseases, 876 metabolites, 179,580 scores and 3,076 recorded pairs.

SMDD names follow index 0–204 and 0–875 in disease_metadata(1).csv and metabolite_metadata(1).csv. Prediction values come from prediction_metabolite_disease_matrix.xlsx. The unlabelled extra column disease_205 is excluded at the owner's request. The alternative 265-column tensor (2).csv is not used.

Recorded/Unrecorded labels follow the 1/0 values in dis_meta_association_matrix.xlsx, with indexed metabolite rows and indexed disease columns. This keeps scores, entity names and labels within the same complete SMDD dataset.

Shared metabolites across multiple diseases takes the top 15 scored metabolites independently for each selected disease and displays those present in at least two lists. All eight study diseases exist in this SMDD catalog. Tables and CSV preserve disease ranks, scores and recorded status. Introductory text is supplied by the data owner.

Open index.html with all assets in one directory, or host with GitHub Pages. shared-metabolites.html is the multi-disease analysis page.

The supplied overview image appears between the study description and disease-selection controls. It opens at full size in a separate tab. Its supplied counts are distinguished from the dynamic current-score overlap calculation.
