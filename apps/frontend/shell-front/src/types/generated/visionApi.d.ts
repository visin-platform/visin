// Generated from apps/backend/vision-service/docs/openapi.yml by tools/openapi-types. Do not edit: run `npm run openapi:types`.

export interface paths {
    "/write-capabilities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Current browser-session write capabilities
         * @description Anonymous users and project credentials receive false. Responses are not cached. Resource writes independently recheck permissions.
         */
        get: operations["getCapabilities"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/write-capabilities/groups": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Groups the signed-in project owner can assign */
        get: operations["getGroups"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/findings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List visible recorded findings
         * @description Includes public projects and the authenticated user's own projects.
         *     Visibility and subject/citation filters apply before the limit. Results
         *     are ordered by createdAt descending, then _id descending to break ties.
         *     To continue, set before to the last row's createdAt + "_" + _id, keeping
         *     the same filters. Example: 2026-09-01T00:00:00.000Z_507f1f77bcf86cd799439011.
         *     Stop when a page has fewer than limit rows; a full final page may be
         *     followed by an empty page. The response data remains an array.
         *     The cursor still works if its row is deleted. Each page reapplies current
         *     visibility; this is not a snapshot. Refresh to see newly added findings
         *     above the cursor or findings made visible since an earlier page.
         */
        get: operations["getFindings"];
        put?: never;
        /**
         * Record a finding
         * @description A written conclusion about one or more runs in a project. The caller must be able to edit the project.
         */
        post: operations["createFinding"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/findings/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a finding */
        get: operations["getFindingById"];
        put?: never;
        post?: never;
        /** Delete a finding */
        delete: operations["deleteFinding"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/findings/{id}/latex": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Export a finding as LaTeX
         * @description The finding as a `.tex` section with a results table of its cited runs.
         *     Returned as JSON rather than a file download, so the app and an assistant
         *     can both use it. `selectBy` names the metric that decides which epoch each
         *     run is reported at, and `direction` says which end of it is better.
         */
        get: operations["exportFinding"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trainings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get all trainings
         * @description Lists only runs the caller may read. Filter by a Visin dataset using `dataset` (or `datasetId`).
         *     Dataset-filtered rows include `models`, `visualizationTypes`, and `bestMetrics` (best and last value with
         *     their epochs and metric direction), in addition to the usual run fields and timing metrics.
         */
        get: operations["getTrainings"];
        put?: never;
        /**
         * Create a new training
         * @description Start a run before posting its epochs. Send your own `uuid` to refer to the
         *     run by an id your script already knows; one is generated otherwise.
         *
         *     Every run belongs to a project: `projectId` (its id or slug) is required, except
         *     with a credential limited to a project, where the run goes into that project and
         *     `projectId` is ignored. A project that does not exist, or that you cannot see,
         *     answers 404 with its name; create it under Projects first. Adding a run takes
         *     `contribute` on the project.
         *
         *     A `dataset` with `source: hf` answers 409 unless the project's storage is set to Hugging Face.
         */
        post: operations["createTraining"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trainings/{id}/samples": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List samples from an inference run
         * @description Filter attributes and fields using JSON objects containing exact values.
         */
        get: operations["listRunSamples"];
        put?: never;
        /**
         * Record a batch of inference samples
         * @description Up to 5,000 samples. Retries with the same content are accepted; conflicting content or a completed run
         *     returns 409. Each sample is checked against the pinned suite before it is stored, and must carry the
         *     attributes scoring groups by: `class` (one of the suite's classes) and `size` (one of its conditions).
         */
        post: operations["postRunSamples"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trainings/best": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The best run of a project or a dataset
         * @description Names the run that did best, and says by what: a run is only the best at something, so the answer carries the
         *     `metric` it was judged on and the direction. Pass a `projectId` for one project, or a `datasetId` for every run
         *     trained on that dataset in the projects the caller can see.
         *
         *     The result a project is judged on is its taxonomy's `primaryMetric` (`metric.source: project`). Without one
         *     it is guessed: a quality score such as `val.mean_iou` from the validation block, else the validation loss
         *     (`metric.source: guessed`). A project whose runs report nothing that reads as a score has no best run, and
         *     `best` is `null`. Direction follows the taxonomy as in the training summary. Across projects whose results
         *     differ, the result used by most of the dataset's runs decides, since a loss and an IoU cannot be compared.
         *
         *     Runs still training count, at the best epoch they have reached so far.
         */
        get: operations["getBestRun"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trainings/stats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get training statistics
         * @description Cost estimates use each project's current CPU/GPU rates. Amounts are
         *     grouped by currency without exchange-rate conversion. Legacy scalar cost
         *     fields and currency are present only when exactly one currency is priced.
         *     Coverage includes unpriced trainings and measured durations in seconds;
         *     zero rates count as priced. These are current estimates, not historical bills.
         *     Weekly activity covers the current UTC Monday-start week and the previous seven.
         *     Runs are grouped by startTime (createdAt when absent); hours sum recorded epoch
         *     durations for those runs, not measured GPU utilization. Missing weeks have no runs.
         */
        get: operations["getTrainingStats"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trainings/tags": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the tags in use
         * @description Every tag on a training the caller can see, for filter suggestions.
         */
        get: operations["getTrainingTags"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trainings/compare": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Compare trainings
         * @description Each entry carries the run's metrics, epochs, latest evaluation results (`aggregatedTestResults`), latest benchmark and its config (`config`, `{ name, data }`), which is null when the run has none or the caller cannot read it. Runs the caller cannot read are left out.
         */
        post: operations["compareTrainings"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trainings/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get training by ID
         * @description A missing item and a private item the caller cannot read both return 404. A project-limited key can receive 403 for an otherwise readable item outside its scope.
         */
        get: operations["getTrainingById"];
        /**
         * Update training
         * @description A `dataset` with `source: hf` answers 409 unless the project's storage is set to Hugging Face.
         */
        put: operations["updateTraining"];
        post?: never;
        /** Delete training */
        delete: operations["deleteTraining"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trainings/deleted": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List deleted trainings the caller can restore
         * @description Most recently deleted first: the caller’s runs in projects they contribute to, and all runs in projects they manage. Requires a signed-in caller.
         */
        get: operations["getDeletedTrainings"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trainings/{id}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Restore a deleted training
         * @description Brings the training back with the epochs and test results its delete removed. Rows deleted separately beforehand stay deleted, and the training is not re-added to comparisons it was removed from.
         */
        post: operations["restoreTraining"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trainings/uuid/{uuid}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get training by UUID
         * @description A missing item and a private item the caller cannot read both return 404. A project-limited key can receive 403 for an otherwise readable item outside its scope.
         */
        get: operations["getTrainingByUuid"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trainings/{id}/epochs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get epochs for a training
         * @description A missing item and a private item the caller cannot read both return 404. A project-limited key can receive 403 for an otherwise readable item outside its scope.
         */
        get: operations["getTrainingWithEpochs"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trainings/{id}/configs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get configurations for a training
         * @description Resolves a non-deleted training and checks its project visibility before
         *     returning its selected config, whose project must also be readable.
         *     Public projects allow anonymous reads; private projects require access through
         *     its owner, the owning group, or an editor group. Project-limited keys are
         *     additionally restricted to their own project.
         */
        get: operations["getConfigsByTraining"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/epochs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create a new epoch
         * @description Without an `epoch_uuid`, it is the version 5 UUID of `<training_uuid>:<epoch>` in the namespace
         *     `1d4809b8-d4d0-5426-96e0-2eb320003dbe` (`uuid5(NAMESPACE_DNS, "epochs.visin")`), so posting the same epoch again
         *     answers `409`. A deleted epoch keeps its id: sending it again gives it the id of `<training_uuid>:<epoch>#2`,
         *     then `#3`. A `pending` or `stalled` run becomes `running`.
         */
        post: operations["createEpoch"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/epochs/batch": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create multiple epochs
         * @description Unordered insertion saves every new epoch even if another UUID already exists. The data array contains inserted epochs; existing contains repeated UUIDs. A row without an epoch_uuid gets the one POST /epochs derives, so a repeated epoch is reported there too. A pending or stalled run becomes running. Other database or validation errors still fail the request.
         */
        post: operations["createEpochsBatch"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/epochs/upload": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Upload epoch data from JSON
         * @description Post one epoch of a run, usually at the end of each epoch in the training loop.
         *     Name the run with `training_uuid` (or its `trainingId`); it must already exist,
         *     so create it with `POST /trainings` first.
         *
         *     `results` is stored as sent. The run's charts read `train` and `val` (the training and validation
         *     curves) and the metrics under them, such as `loss` and `mean_iou`; a key under `val` or `train` that
         *     holds metrics such as `iou` is a class, found without being declared. A metric an epoch did not
         *     report is left out, not sent as `0`. See /docs/sending-results for every name the charts read.
         *
         *     Without an `epoch_uuid`, one is derived from the run and the epoch number (see `POST /epochs`), so posting
         *     the same epoch again answers `409`. A `pending` or `stalled` run becomes `running`.
         */
        post: operations["createEpochFromJson"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/epochs/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get epoch by ID */
        get: operations["getEpochById"];
        /** Update epoch */
        put: operations["updateEpoch"];
        post?: never;
        /**
         * Delete epoch
         * @description Soft-deletes the epoch together with the test results recorded against it.
         */
        delete: operations["deleteEpoch"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/epochs/uuid/{uuid}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get epoch by UUID */
        get: operations["getEpochByUuid"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/epochs/training/{trainingId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get epochs by training ID */
        get: operations["getEpochsByTraining"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/configs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get all configurations */
        get: operations["getAllConfigs"];
        put?: never;
        /**
         * Create a new configuration
         * @description A configuration belongs to a project and is seen by whoever can read that project.
         *     `projectId` (its id or slug) is required, except with a credential limited to a
         *     project, which supplies its own.
         */
        post: operations["createConfig"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/configs/upload": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Upload configuration from JSON */
        post: operations["createConfigFromJson"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/configs/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get configuration by ID */
        get: operations["getConfigById"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/configs/uuid/{uuid}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get configuration by UUID */
        get: operations["getConfigByUuid"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/visualizations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Create a new visualization */
        post: operations["createVisualization"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/visualizations/upload-url": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Get upload URL for visualization */
        post: operations["getVisualizationUploadUrl"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/visualizations/types": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get visualization types */
        get: operations["getVisualizationTypes"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/visualizations/{visualization_uuid}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get visualization by UUID */
        get: operations["getVisualizationByUuid"];
        put?: never;
        post?: never;
        /** Delete visualization */
        delete: operations["deleteVisualization"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/visualizations/epoch/{epoch_uuid}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get visualizations by epoch UUID */
        get: operations["getVisualizationsByEpoch"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/visualizations/training/{training_uuid}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get visualizations by training UUID */
        get: operations["getVisualizationsByTraining"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/visualizations/training": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List visualizations across visible trainings
         * @description The same listing as for one training, over every training the caller can see.
         */
        get: operations["getVisualizationsAcrossTrainings"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/visualizations/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Visualization counts per training
         * @description For each visible training, how many visualizations it has of each type and at which epochs. No images or signed URLs.
         */
        get: operations["getVisualizationSummary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/benchmarks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get all benchmarks */
        get: operations["getBenchmarks"];
        put?: never;
        /** Create a new benchmark */
        post: operations["createBenchmark"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/benchmarks/upload": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Upload benchmark from JSON */
        post: operations["uploadBenchmark"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/benchmarks/stats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get benchmark statistics */
        get: operations["getBenchmarkStats"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/benchmarks/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get benchmark by ID */
        get: operations["getBenchmarkById"];
        /** Update benchmark */
        put: operations["updateBenchmark"];
        post?: never;
        /** Delete benchmark */
        delete: operations["deleteBenchmark"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/comparisons": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get all comparisons */
        get: operations["getComparisons"];
        put?: never;
        /**
         * Create a new comparison
         * @description A comparison with a `projectId` follows that project. One without is personal:
         *     only its creator sees it, only while they can read every project its items come
         *     from, and a credential limited to a project cannot make one.
         */
        post: operations["createComparison"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/comparisons/stats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get comparison statistics */
        get: operations["getComparisonStats"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/comparisons/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get comparison by ID */
        get: operations["getComparisonById"];
        /** Update comparison */
        put: operations["updateComparison"];
        post?: never;
        /** Delete comparison */
        delete: operations["deleteComparison"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/comparisons/uuid/{uuid}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get comparison by UUID */
        get: operations["getComparisonByUuid"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/projects": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get all projects */
        get: operations["getProjects"];
        put?: never;
        /**
         * Create a new project
         * @description It belongs to you, or with `owner` to a group you are in. Only a group's owner can
         *     make one of its projects public.
         */
        post: operations["createProject"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/projects/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get project by ID or slug
         * @description A missing item and a private item the caller cannot read both return 404. A project-limited key can receive 403 for an otherwise readable item outside its scope.
         */
        get: operations["getProjectByIdOrSlug"];
        /**
         * Update project
         * @description Settings take `manage`; changing `visibility` takes `own`.
         */
        put: operations["updateProject"];
        post?: never;
        /**
         * Move a project to the trash
         * @description Hidden at once, with its runs. Its owner can restore it for 30 days; after that it
         *     is deleted for good with everything in it. Takes `manage`.
         */
        delete: operations["deleteProject"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/projects/trash": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Projects in the trash
         * @description Projects in the trash that you manage, most recently trashed first, each with `purgeAt`.
         */
        get: operations["listTrashedProjects"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/projects/{id}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Restore a project from the trash
         * @description Brings back the project and the runs that went to the trash with it. Takes `own`.
         */
        post: operations["restoreProject"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/projects/{id}/permanent": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete a project for good
         * @description Only from the trash, and only for its owner: deletes the project, its runs, results,
         *     visualizations and their files, comparisons, findings and configurations at once,
         *     rather than after 30 days.
         */
        delete: operations["deleteProjectForever"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/projects/{id}/owner": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Transfer a project
         * @description Hand the project, with everything in it, to another owner. You can move your own
         *     project to a group you are in (one way); a group's owner can move the group's
         *     project to one of its members, or to another group they are in.
         */
        put: operations["transferProject"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/projects/{id}/dashboard-stats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get project dashboard statistics */
        get: operations["getProjectDashboardStats"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trainings/{id}/heartbeat": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Report that a training is alive
         * @description Refreshes server receipt time. A stalled run resumes; completed and failed runs remain terminal.
         */
        post: operations["heartbeatTraining"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trainings/{id}/models": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Link a model to a training
         * @description Links a model to a run, as one of two providers (`provider`).
         *
         *     **`hf`** records a pointer to a model on the Hub, pinned to the commit a run produced. Visin stores the
         *     reference, not the checkpoint: upload it where it was trained, with your own Hugging Face token, then report
         *     it here. The project's storage must be set to `hf` (project settings); a `visin` project answers `409`.
         *
         *     **`visin`** claims a file uploaded through `POST /trainings/{id}/models/upload-url`. It answers at once with
         *     `status: verifying`; the file is read in the background, which records its `sha256` and checks the one you
         *     declared (a mismatch ends as `failed` and the file is deleted). One file per format and epoch: claiming the
         *     same file again is a no-op that returns `200`, a different file for the same format and epoch is a `409`
         *     until the first is unlinked (a `failed` one is replaced). Any project may link one.
         *
         *     Repeating a link is a no-op that returns `200`, so a pipeline can retry freely. A run links at most 50 models.
         *     Needs write access to the run.
         */
        post: operations["addTrainingModel"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trainings/{id}/models/upload-url": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Reserve an upload for a model file
         * @description The first of three calls that store a checkpoint here: reserve, send the bytes, claim.
         *
         *     1. `POST` this with the format (and the size, to be refused early). The answer is a `fileId` and a signed
         *        `uploadUrl`, valid for `expiresInMinutes`.
         *     2. `PUT` the file to `uploadUrl`, in chunks with `Content-Range` if it is large (a proxy in front of Visin
         *        commonly limits one request to about 100 MB).
         *     3. `POST /trainings/{id}/models` with `{ "provider": "visin", "fileId": …, "format": …, "license": … }`.
         *
         *     A file is at most `maxBytes` (4 GiB). Needs write access to the run.
         */
        post: operations["createTrainingModelUpload"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trainings/{id}/models/{modelId}/file": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Download a stored model
         * @description The checkpoint's bytes in the response, for a caller that takes one response as the data and follows no link
         *     inside it, such as a dataspace connector's data plane. Readable by anyone who may read the run.
         *
         *     Resumable: send `Range: bytes=<from>-` (one range), with `If-Range` set to the `ETag` or `Last-Modified` you
         *     saw. Several ranges or an unreadable header get the whole file; a range starting past the end is a `416`.
         *     `HEAD` returns the headers alone. `Repr-Digest` carries the file's SHA-256 (RFC 9530), also on a `206`.
         *
         *     A model is served only when its `status` is `ready` and its `license` is stated; otherwise `409` says which.
         *     A link to a Hub repo has no file here (`404`).
         */
        get: operations["downloadTrainingModel"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trainings/{id}/models/{modelId}/outputs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Describe what a stored model produced
         * @description What the model produced on the frames its run was evaluated on, the scores of its checkpoint, and where both
         *     came from, as JSON. Readable by anyone who may read the run, and refused on the same terms as the weights
         *     (`409` unless the model is `ready` and its `license` is stated, and names an epoch the run recorded).
         *
         *     The outputs are the visualizations the run uploaded against the model's epoch, one row per kind and frame
         *     (the newest upload of a frame wins). Fetch an image through `GET /visualizations/{visualizationUuid}`.
         *
         *     - `mask`: the predicted class of every pixel, as pixel values (class indices in `modelInfo`).
         *     - `segment`: the prediction in the class colours.
         *     - `confidence`: the maximum class probability (`p_max`), in [1/C, 1]. Each row's `confidenceEncoding` is
         *       `uint8` (`round(255 × p)`), `uint16` (`round(65535 × p)`), or `unknown` for older uploads.
         *
         *     `metrics` is what the model's epoch reported and the tests visible to the caller in this project, per
         *     condition and class; a public reader sees published suite results and the run's unsuited tests. `trainedOn` is
         *     the training dataset and revision, `predictedOn` the prediction datasets and their frames. A prediction dataset
         *     missing from the upload metadata is `null`; it is never assumed to be the training dataset.
         *
         *     Visualization uploads can report `metadata.prediction` with `dataset: { source: 'visin', id, revision,
         *     archiveRevision }`, `frame` (input frame name), `width`, `height`, and `confidenceEncoding`. Geometry is
         *     reported per file: predictions use input-image coordinates (e.g. 1363×768 for Iseauto), and ONNX produces
         *     probabilities at its square input size without preserving aspect ratio. Resize logits bilinearly
         *     to input-image size before softmax and argmax; for an ONNX graph's probabilities, interpolate log probabilities
         *     instead to preserve the same decoder. The model's `modelInfo.transforms` carries preprocessing.
         *
         *     At most 5,000 rows are listed (`truncated`); `totals` counts every output of each kind.
         */
        get: operations["getModelOutputs"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trainings/{id}/models/{modelId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Unlink a model from a training
         * @description Removes the pointer only; nothing on the Hub is touched. Allowed whatever the project's storage is now.
         */
        delete: operations["removeTrainingModel"];
        options?: never;
        head?: never;
        /**
         * Link a demo Space to a model
         * @description Records, or clears with `null`, the Hugging Face Space where anyone can try this model. Visin does not check that the Space exists. Needs write access to the run.
         */
        patch: operations["setTrainingModelDemo"];
        trace?: never;
    };
    "/models": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Model registry
         * @description Every Hub link and stored Visin model in runs the caller may see. Stored formats of the same checkpoint
         *     stay on the same page: pagination counts checkpoints, and a page can contain both the `.pth` and `.onnx` links. This is what to open to
         *     answer "which model should I use": filter by project or dataset, and rank by how well each run did on a
         *     result of your choice.
         *
         *     With `metric`, a row carries two scores that are not the same thing. `best` is where the *run* peaked on the
         *     result. `checkpoint` is what the epoch the link names (`model.epoch`) reported, so a checkpoint saved at epoch
         *     12 is not credited with the epoch-40 peak. A link that names its epoch is ranked by `checkpoint` alone, and is
         *     listed last when that epoch did not report the result. A link without an epoch is ranked by `best`.
         *
         *     Visin does not know whether a result is better high or low, so `direction` is yours to give. A project-limited
         *     key sees only its own project.
         */
        get: operations["getModels"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/evaluations/leaderboard": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Rank readable recorded results, including migrated evaluations
         * @description Includes completed recorded scores without a suite. Uses normal evaluation access permissions, so private
         *     projects remain private. Selects the latest completed live result per project, suite and checkpoint or run,
         *     then filters verification and ranks the selected metric. Different data remains labelled by project and run.
         *     Verification is a label, not a condition for inclusion. Scores with no value for the selected metric are omitted.
         */
        get: operations["getRecordedLeaderboard"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/evaluations/{id}/verification": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Set or remove verification on a result
         * @description A manager of the result's project, or an automated job using their project-scoped API key, sets verification.
         *     True stamps `verifiedAt` and `verifiedBy` on the server; false clears both. Repeating the same action is harmless.
         *     Verification does not change the score, protocol validation or publication. Public readers see the timestamp,
         *     but never the account id. Needs `manage` on the project.
         */
        post: operations["verifyEvaluation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/evaluations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List evaluations
         * @description Evaluations in the projects the caller may read, newest first. In a project the caller is part of, all of them; in a
         *     public project they are not part of, only the published ones, without who recorded them. Result blobs and
         *     provenance are left out; open one to read them, or ask for `include=results` on a small page.
         *
         *     What a run reported is here too: a result recorded without a suite (a test), and one scored on a suite, both
         *     carry the run (`run`) and epoch (`epochInfo`) they came from when those are still live. Filter by run with
         *     `trainingId` or `trainingUuid`, and by epoch with `epoch` or `epochUuids`.
         */
        get: operations["getEvaluations"];
        put?: never;
        /**
         * Record an evaluation
         * @description Record one checkpoint's results, optionally against a suite version. Name the project, or leave it out and name
         *     the epoch the result came from (`source.epochUuid`): a run's pipeline knows its epoch, and the epoch's project is
         *     the run's. A result recorded without a suite (a test a run reports) is stored and shown but not ranked. The
         *     server judges the result and stores
         *     the verdict in `validation`: a well-formed result that cannot be ranked is kept, with the reasons, rather than
         *     refused. A malformed body, a credential in `provenance`, an unknown suite or an archived one is refused.
         *
         *     Send your own `uuid`. The same result again answers `200` with the stored evaluation, so a retry after a lost
         *     response is safe; a different result under that uuid is `409`. To correct a result, send a new one with
         *     `supersedesId`, of the same suite and the same checkpoint: the corrected result is then replaced by the
         *     correction and leaves the ranking even when the correction cannot be ranked. One live correction at a time can
         *     replace a result (`409` otherwise); trashing the correction gives the original its place back. Results never
         *     change.
         *
         *     A Hub checkpoint needs a project whose storage is Hugging Face. Needs `contribute` on the project.
         *
         *     For a sample suite, `source.trainingUuid` must name a completed inference run pinned to the suite. The server
         *     computes results and counts from its samples and ignores any supplied results and counts. Human reference rows
         *     must match the suite's reference digest; the reference evaluation is never ranked.
         */
        post: operations["createEvaluation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/evaluations/promote": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Rank a result you already have
         * @description Copy a result recorded without a suite (a test a run reported) onto one, so it can be ranked without being run
         *     again. The evaluation it is copied from is not changed: its results are copied as they are, and the new evaluation
         *     records the run, epoch and evaluation it came from, with provenance saying it was promoted.
         *
         *     A result recorded without a suite carries no checkpoint identity and no sample counts, so you supply both. What you
         *     supply is yours to vouch for. The verdict is computed like any other, and a result that cannot be ranked is stored
         *     with its reasons.
         *
         *     Promoting the same evaluation onto the same suite again returns the first (`200`). A different checkpoint, or
         *     different sample counts, for it is `409` until that evaluation is trashed; a failed evaluation, or one already
         *     judged on that suite, is `409` too. Needs `manage` on the evaluation's project.
         */
        post: operations["promoteEvaluation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/evaluations/{id}/publish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Publish an evaluation to its public leaderboard
         * @description Put one ranked result on the public leaderboard of its suite. Publishing is a decision about a single result: a
         *     public project or suite does not publish anything by existing.
         *
         *     Only a ranked, completed result can be published, in a **public project** and on a **public suite**; otherwise
         *     `409` says which. Only the checkpoint's **latest** ranked result on the suite can be published, because a
         *     leaderboard shows each checkpoint by its latest result: publishing an earlier, better one would let the best of
         *     several attempts stand in for the model, so it is `409`. A result replaced by a correction cannot be published
         *     either. Recording a newer ranked result of a checkpoint withdraws its earlier published ones, and the newer one
         *     is published on its own. Needs `manage` on the project. The public views re-check all of it on every read, so
         *     withdrawing, trashing, or making the project or suite private removes the result at once. Publishing again is
         *     harmless. The change is recorded in the project's history.
         *
         *     What becomes public is limited to a fixed set of fields. See `GET /public/evaluations/{id}`.
         */
        post: operations["publishEvaluation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/evaluations/{id}/withdraw": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Take an evaluation off the public leaderboard
         * @description Removes it from every public list and detail at once. Withdrawing one that is not published changes nothing. Needs `manage` on the project.
         */
        post: operations["withdrawEvaluation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/evaluations/{id}/approve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Approve a result submitted to a suite
         * @description Compatibility action for a suite manager to verify a published result. Sets the same `verifiedAt` and
         *     `verifiedBy` fields as the verification action; it does not control visibility. Needs `manage` on the suite's
         *     project. An unpublished result is `409`; an already verified result answers `200`.
         */
        post: operations["approveEvaluation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/evaluations/{id}/hide": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Hide a published result from a suite's leaderboard
         * @description A manager of the suite's own project can take any published result off the suite's public leaderboard, whichever
         *     project it is from. The reason is kept with it, and the change is recorded. Its submitter can still see it and
         *     withdraw it, but cannot publish it again until a manager shows it. Needs `manage` on the suite's project.
         */
        post: operations["hideEvaluation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/evaluations/{id}/unhide": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Show a hidden result on its suite's leaderboard again
         * @description Needs `manage` on the suite's project. Its publisher's decision to publish it is still in force, so it stands on the board again. Unhiding one that is not hidden changes nothing.
         */
        post: operations["unhideEvaluation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/papers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Your papers
         * @description The papers you own or can contribute to through a group, drafts included, most recently changed first. With
         *     `scope=trash`, the ones in the trash that you manage. Needs a signed-in session: no API key reaches papers.
         */
        get: operations["listMyPapers"];
        put?: never;
        /**
         * Add a paper
         * @description It belongs to you, or with `owner` to a group you are in. Authors may be linked to Visin accounts with `userId`;
         *     a link to anyone but yourself waits for that person to confirm it. A public paper needs an arXiv id, a DOI, a
         *     link to the paper or an uploaded PDF (`PUT /papers/{id}/pdf`), and must cite at least one result that is public on Visin.
         */
        post: operations["createPaper"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/papers/authorship-requests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Papers that name you as an author and wait for your answer */
        get: operations["listAuthorshipRequests"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/papers/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a paper
         * @description A public paper is open to anyone, and a draft to its owner. Anything else reads as not found.
         */
        get: operations["getPaper"];
        /**
         * Change a paper
         * @description What is sent replaces what was there, and `null` clears an optional field. Changing who can see it takes owning it.
         *     Results it already cited are kept as they were; only new ones are checked against what you may read.
         */
        put: operations["updatePaper"];
        post?: never;
        /**
         * Move a paper to the trash
         * @description Restorable by its owner for 30 days.
         */
        delete: operations["trashPaper"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/papers/{id}/document": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Where a paper's PDF stands
         * @description Whether the PDF behind the paper's address has been read into storage and text: `none` (the paper has no PDF
         *     address), `pending` (being read; asking starts the read for a paper made before this existed), `ready`, or `failed`
         *     with a short `error`. A paper that is not visible to the caller reads as not found.
         */
        get: operations["getPaperDocument"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/papers/{id}/document/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Read a paper's PDF again
         * @description For the paper's managers, after correcting its PDF address or when the file at the address was replaced.
         */
        post: operations["refreshPaperDocument"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/papers/{id}/pdf": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The paper's PDF
         * @description The copy kept in storage, to show beside the paper's page, so a reader does not depend on the publisher's server.
         *     Found only while the PDF is `ready`, and only for someone who may read the paper.
         */
        get: operations["getPaperPdf"];
        /**
         * Upload a paper's PDF
         * @description For the paper's managers: the PDF file itself as the request body (`application/pdf`, up to 30 MB), in place of
         *     an address to read it from. It is read at once, so a file that is not a readable PDF is refused and the paper keeps
         *     what it had. An uploaded file counts as a way to the paper for a public one, and no PDF address replaces it until
         *     it is removed.
         */
        put: operations["uploadPaperPdf"];
        post?: never;
        /**
         * Remove a paper's uploaded PDF
         * @description For the paper's managers: takes the uploaded file away. The paper goes back to its PDF address, or to none. A
         *     public paper that has no other way to it (an arXiv id, a DOI or a link) cannot lose its only one this way.
         */
        delete: operations["deletePaperPdf"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/paper-documents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Find papers, for an assistant
         * @description Read-only, for an assistant acting for a person: the papers that person may read (public ones, their own and
         *     their groups'), found by words in the title, abstract, authors, tags or venue, or by an arXiv id or DOI. Another
         *     person's draft is never listed. A key limited to one project finds none, since a paper belongs to no project.
         */
        get: operations["listPapersForAssistant"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/paper-documents/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A paper, for an assistant
         * @description Read-only, for an assistant acting for a person: the paper as that person may see it (authors, abstract, and the
         *     results it cites on Visin, each only while it is still public) and whether its text can be searched. A key limited
         *     to one project reads no paper, since a paper belongs to none. Nothing here changes a paper.
         */
        get: operations["getPaperForAssistant"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/paper-documents/{id}/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Search inside a paper
         * @description The pages of the paper that mention a word, a number or a phrase, best first, each with a few quoted passages.
         *     Read the page before relying on a snippet. Only for a paper whose PDF is `ready`.
         */
        get: operations["searchPaperText"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/paper-documents/{id}/pages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read pages of a paper
         * @description Whole pages from `from` up to `to` (at most 20 asked for), as many as fit one read, about 18,000 characters: four
         *     or five dense pages. `next` is the page to continue from when the range was longer than one read can carry, and is
         *     absent once the range or the paper ends. A page is cut (`cut: true`) only if it alone exceeds the budget.
         */
        get: operations["readPaperPages"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/papers/{id}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Restore a paper from the trash */
        post: operations["restorePaper"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/papers/{id}/authorship": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Confirm or remove your name on a paper
         * @description `linked: true` confirms that an author name on a public paper is you, which puts the paper on your page.
         *     `linked: false` removes the link, now or later, and stops the paper's owner from linking you again.
         */
        put: operations["answerAuthorship"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/public/papers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the public papers
         * @description Papers anyone can open, a page at a time. The same for everyone who asks, so a signed-in author's drafts never mix
         *     in. A person's list holds only the papers they have confirmed they wrote. Anonymous, never cached, and rate limited
         *     by client address.
         */
        get: operations["getPublicPapers"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/public/share/papers/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The preview page for a link to a public paper
         * @description Like the project's: a tiny HTML page with Open Graph tags that sends a person on to the paper in the app. A private,
         *     trashed or unknown paper answers 404.
         */
        get: operations["getPaperSharePage"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/public/share/projects/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The preview page for a link to a public project
         * @description A tiny HTML page with Open Graph tags (title, description, picture) that sends a person on to the project in the
         *     app. The app is client-rendered, so this is what a chat or a social feed reads when a link is pasted. It is what the
         *     app's Share button copies. A private, trashed or unknown project, and a deployment with no `SHELL_FRONT_URL`, all
         *     answer the same 404. Anonymous, never cached, and sent with a `default-src 'none'` policy.
         */
        get: operations["getProjectSharePage"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/public/share/leaderboards/{slug}/{version}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Preview page for a public leaderboard link */
        get: operations["getLeaderboardSharePage"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/public/sitemap.xml": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Public project, leaderboard and paper addresses for search engines
         * @description A sitemap of public projects, public papers and public leaderboards whose projects remain public and live, at most 5,000 per kind.
         *     The shell advertises this API endpoint in robots.txt. 404 where this deployment has no `SHELL_FRONT_URL`.
         */
        get: operations["getPublicSitemap"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/public/projects": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the public projects
         * @description The projects anyone can open, a page at a time, as cards: owner (as far as the owner agreed to be shown), the number
         *     of runs and when the latest started. The same for everyone who asks, so a signed-in member's own private projects
         *     never mix in. Anonymous, never cached, and rate limited by client address.
         */
        get: operations["getPublicProjects"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/public/projects/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read a public project */
        get: operations["getPublicProjectDetail"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/public/papers/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read a public paper */
        get: operations["getPublicPaperDetail"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/public/trainings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List public training runs */
        get: operations["getPublicTrainings"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/public/trainings/{id}/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read a public training summary */
        get: operations["getPublicTrainingSummary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/public/visualizations/training/{training_uuid}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List public training visualizations */
        get: operations["getPublicTrainingVisualizations"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/public/findings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The latest findings in public projects
         * @description Written conclusions, newest first, from public projects only, the same for everyone who asks: a member's findings in
         *     their own private projects are not here. Never the body, and never which account wrote one. Anonymous, never cached.
         */
        get: operations["getPublicFindings"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/public/activity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * What a person or a group has been doing in public
         * @description Newest first: projects made, findings posted, runs started (one line per project per UTC day, not one per run) and
         *     results recorded. Derived on each request from what is stored rather than from a log, so it is never stale, and a
         *     project made private or trashed takes its whole history out of it at once. Only public projects count, whoever asks,
         *     and of the evaluations only what a reader of a public project is shown (its runs' tests, and what a manager
         *     published). Anonymous, never cached, and rate limited by client address.
         */
        get: operations["getPublicActivity"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/public/leaderboards": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the public leaderboards
         * @description The suites that have at least one published, ranked result, newest activity first. Anonymous, and the same for
         *     everyone: a credential in the request is not read. Never cached (`Cache-Control: no-store`), so a withdrawal is
         *     not left standing anywhere, and rate limited by client address.
         */
        get: operations["getPublicLeaderboards"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/public/leaderboards/{slug}/{version}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a public leaderboard
         * @description The ranking of one suite version over its published results. One row per checkpoint and project, from the
         *     checkpoint's latest ranked attempt, never its best, and only when that very attempt is published: a newer ranked
         *     attempt that is not published takes the row off the board until it is. Another project's result for the same
         *     checkpoint is its own row. Ties share a rank; direction comes from the suite. `attempts` counts every attempt
         *     the project recorded, published or not. `evidence` says the results are the submitters' own claims.
         *
         *     A suite that is private, absent or in a trashed project is `404`. Anonymous, never cached, rate limited.
         *     Selection, attempt counts and ranks use the complete authorized pool before paging the summaries.
         *     Ranks are global within that pool, including ties across page boundaries.
         */
        get: operations["getPublicLeaderboard"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/public/evaluations/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the evidence behind a public entry
         * @description The scores, sample counts, checkpoint and evaluator of one published result, and nothing else: no commands,
         *     hosts, environment, raw configuration, run or user ids, or private dataset names. One that is not published, or
         *     whose project or suite is no longer public, is `404`. Published evidence remains addressable even when
         *     it is superseded in the ranking or falls outside the current leaderboard page.
         */
        get: operations["getPublicEvaluation"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/public/badges/{slug}/{version}/{checkpointKey}.svg": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A badge for a published checkpoint
         * @description A small SVG, such as `road-test v1 | mIoU 0.7351 · rank 2/9`, for one checkpoint published to one public
         *     suite version, to embed in a README or a model card. It says nothing the public leaderboard page does not,
         *     and it is `404` for anything that is not currently published there (a withdrawn, trashed or never published
         *     result, a private suite or project), whatever the reason. Anonymous, never cached, rate limited.
         *
         *     Two projects can each publish the same checkpoint, so the badge names the project whose row it shows
         *     (`project`, its slug or id); a badge for another project's row is a different badge.
         *
         *     `checkpointKey` is the canonical key, URL-encoded because it holds `:`, `@` and `/`:
         *     `hf:<repo>@<commit>:<path>` for a Hub checkpoint (the repo in lower case, the path empty when there is none) or
         *     `sha256:<digest>` for weights held elsewhere.
         */
        get: operations["getPublicBadge"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/evaluations/check": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Check a result without recording it
         * @description Judge a result exactly as recording it would, and store nothing. Use it before an expensive upload to learn why
         *     a result would be unranked. It needs the same access as recording, and the same readable suite.
         */
        post: operations["checkEvaluation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/evaluations/uuid/{uuid}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get an evaluation by your own uuid
         * @description For recovering after a lost response. A uuid is unique within a project, so the project is part of the address.
         */
        get: operations["getEvaluationByUuid"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/evaluations/{id}/disagreements/{otherId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List samples where two judges disagree
         * @description Returns a page of matching sample IDs, attributes, both decisions and raw replies, and the reference
         *     fields when available. The caller must be allowed to read both evaluations, both runs and the reference.
         */
        get: operations["listJudgeDisagreements"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/evaluations/{id}/compare/{otherId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Compare two sample-scored evaluations
         * @description Compare matching samples on one suite. Returns categorical transition counts, agreement, kappa and
         *     weighted divergence by class, size and role. Where the suite has a human reference, outcome groups also
         *     include reference error and flip counts. Both evaluations, their runs and the reference must be readable.
         */
        get: operations["compareJudgePair"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/evaluations/{id}/reference": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The human reference of a sample evaluation
         * @description The suite's reference evaluation (a human checkpoint whose samples match the suite's reference digest) that
         *     this sample-scored evaluation is measured against. `404` when the suite has none, or the caller cannot read it.
         */
        get: operations["getReferenceEvaluation"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/evaluations/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get an evaluation
         * @description One that does not exist, is in the trash, or is in a project the caller may not read answers `404`.
         */
        get: operations["getEvaluation"];
        put?: never;
        post?: never;
        /**
         * Move an evaluation to the trash
         * @description A trashed evaluation leaves every list and leaderboard. Needs `manage`, or `contribute` for one the caller
         *     recorded. Bring it back with `POST /evaluations/{id}/restore`.
         */
        delete: operations["trashEvaluation"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/evaluations/{id}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Restore a trashed evaluation */
        post: operations["restoreEvaluation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/suites": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List suites
         * @description The suites the caller may read: those of projects they can read, and public suites of live projects. Newest
         *     version first within a name. Archived suites are left out unless `includeArchived` is `true`.
         */
        get: operations["getSuites"];
        put?: never;
        /**
         * Publish a suite version
         * @description Publish a scoring protocol. A published version never changes, so a score on `slug@version` always means
         *     the same thing.
         *
         *     Publishing the same protocol again returns the stored suite with `200`, so a pipeline's setup script can
         *     run every time. A different protocol under a version that exists is `409`: publish it as the next version.
         *     A `slug` is one name per deployment. Ownership is reserved atomically before inserting a version, so
         *     concurrent publishes by different projects return `409` for the losing project even at different versions.
         *     The reservation survives insertion failures and project purges; only the original project may retry a failed
         *     insertion. Names cannot be reassigned. Existing suites acquire reservations lazily; conflicting historical
         *     ownership returns `409` and requires operator resolution without rewriting published protocols.
         *
         *     `dataTerms` says what the evaluated data is licensed under, where it lives and how to credit it. Say it
         *     for data you did not make: Visin shows it on the leaderboard beside the scores and holds no copy of the data.
         *     A new version does not inherit it from the last, because the data may have changed; a retried publish of an
         *     existing version leaves the stored one alone (correct it with `PATCH`).
         *
         *     Creating a private version needs `contribute` on the project. Creating a public version needs `manage`,
         *     whether `visibility: public` is explicit or inherited. The first version defaults to private; a new version
         *     inherits the highest existing version's visibility unless specified. A contributor can explicitly choose
         *     `visibility: private`; inherited public visibility otherwise returns `403`.
         *
         *     Existing-version retries return the stored metadata, including visibility, without changing it or recording
         *     another disclosure event. Initial public creation is recorded as a visibility event.
         *     A key limited to one project can publish to that project only. With write scope, it may create a public suite
         *     there when its actor has `manage`; the key itself grants no extra sharing permission.
         */
        post: operations["createSuite"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/suites/check": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Compute the digest of a protocol without publishing it
         * @description The digest the server would store for this protocol, and the protocol with its defaults filled in. Nothing is
         *     stored. An evaluator calls this with the protocol file it is about to run and sends the digest back as
         *     `evidence.protocolDigest`, so the digest comes from the file actually used. The server alone canonicalizes
         *     (defaults filled in, keys sorted), so clients never reimplement it.
         */
        post: operations["checkSuite"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/suites/{slug}/{version}/submissions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Unverified and hidden results on a suite
         * @description For a manager of the suite's own project: published results without verification, and the ones hidden from
         *     its leaderboard, each with the checkpoint, the
         *     submitting project's name and the headline score, and nothing else of that project's records. Needs `manage` on the
         *     suite's project; a suite the caller cannot read is `404`.
         */
        get: operations["getSuiteSubmissions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/suites/{slug}/{version}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a suite version
         * @description A suite that does not exist and one the caller may not read both answer `404`.
         */
        get: operations["getSuite"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Rename, reword, share or archive a suite
         * @description The protocol cannot change. `dataTerms` (the licence, source and credit of the evaluated data) can, because it
         *     describes the data rather than how it is scored; `null` takes it back. Archiving stops new evaluations and keeps every result readable. Needs `manage`
         *     on the project, or `contribute` on a suite the caller published; changing `visibility` or `submissions` needs
         *     `manage`. Making a suite private ends the publication of every result on it, so making it public again does not
         *     publish them afresh; changing `submissions` leaves what is published as it is.
         */
        patch: operations["updateSuite"];
        trace?: never;
    };
    "/suites/{slug}/{version}/leaderboard": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Rank the evaluations of a suite version
         * @description One row per checkpoint: its latest eligible completed evaluation by server arrival time, never its best
         *     repeat. Direction comes from the suite. Ties share a rank. Checkpoints with attempts but none eligible are
         *     listed under `unranked` with their reasons.
         *
         *     The pool is the evaluations of this suite version in projects the caller may read, and `scope` says how many
         *     there were, so a rank is a position within that pool and not among everything ever run.
         *     Selection, attempt counts and ranks use the complete authorized pool before paging the summaries.
         *     Ranks are global within that pool, including ties across page boundaries.
         */
        get: operations["getSuiteLeaderboard"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trainings/{id}/model-card": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Model card for a run
         * @description The README a Hugging Face model repo should carry, written from what Visin recorded for the run: its dataset
         *     and commit, the epoch reached, headline results, per-condition test results and speed. The front matter is the
         *     Hub's `model-index`, so the scores show on the model page; it is left out when the project's task type does
         *     not name a Hub task. No config values are included, since a config can hold anything.
         *
         *     `visin.Run.log_model` fetches this and uploads it as `README.md` when the repo has none.
         */
        get: operations["getModelCard"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/trainings/{id}/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * How a run did, in one call
         * @description The run's state, dataset, config, linked models and provenance, and for every result it reported (the
         *     shallowest numeric entries of an epoch's blocks, such as `val.mean_iou`, plus any top-level result, leaving out
         *     per-class rows, telemetry nested below the summaries and bookkeeping like `lr`) the best epoch beside the last. A run's last
         *     epoch is not its result, so both are given.
         *
         *     "Best" follows the project's taxonomy: a metric the project marked `higher` or `lower` is read that way
         *     (`directionFrom: taxonomy`). Any other is guessed from its name, so a loss or a latency is lower-is-better
         *     and the rest higher (`directionFrom: default`); check `directionFrom` before trusting a guess. At most 60
         *     results are listed.
         *     A missing run and a private run the caller cannot read both return 404. A project-limited key can receive 403 for an otherwise readable run outside its scope.
         */
        get: operations["getTrainingSummary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/.well-known/visin": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Where the rest of this deployment is, and what your credential is
         * @description What a client needs to set itself up from this one address: the dataset service's and the web app's public
         *     addresses (each left out when the deployment has not configured it), and, for the credential sent, what
         *     kind it is and what it can do. `visin login` uses it, so a researcher enters one address and one key.
         *
         *     Open to anyone. With no credential the kind is `anonymous`; a browser session is `session`; a user API key is
         *     `api-key`; an API key limited to one project is `pipeline-key`, with that project. An API key's `scopes` say
         *     what it may do.
         */
        get: operations["getDiscovery"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/comparisons/{id}/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Export a comparison of trainings as a spreadsheet
         * @description One row per run: its name, status, dataset, epochs and linked models, then for every result any of them
         *     reported (the shallowest numeric entries of an epoch's blocks, such as `val.mean_iou`, plus any top-level result, leaving out
         *     per-class rows, telemetry nested below the summaries and bookkeeping like `lr`) its best value, the epoch
         *     that was reached at, the last value, and which way better was read. "(assumed)" after the direction marks
         *     one guessed from the result's name rather than set in the project's taxonomy.
         *
         *     `csv` is UTF-8 with a byte-order mark, so Excel reads accents correctly; text that a spreadsheet would
         *     run as a formula is made inert. `xlsx` keeps numbers as numbers. A run the caller may not read, or that has
         *     been deleted, is left out. Only a comparison of trainings can be exported: any other kind answers `400`.
         */
        get: operations["exportComparison"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        PaperDocumentState: {
            /** @enum {string} */
            status: "none" | "pending" | "ready" | "failed";
            /** @description The PDF can be shown from storage */
            viewable: boolean;
            pageCount?: number;
            /** @description The text was cut at the limits, so later pages are missing */
            truncated?: boolean;
            /** @description The PDF is a file its owner uploaded, not one read from an address */
            uploaded?: boolean;
            /** @description A short reason a read failed */
            error?: string;
        };
        Error: {
            /** @enum {boolean} */
            success: false;
            /**
             * @description The kind of failure
             * @example NotFoundError
             */
            error: string;
            /**
             * @description What went wrong, naming the field or record
             * @example Training not found with uuid: 5f0c6a2e-1d4b-4c3a-9a53-2b7e1f0d8c11
             */
            message: string;
        };
        Success: {
            /** @example true */
            success: boolean;
        };
        PaginationMeta: {
            /** @example 1 */
            page?: number;
            /** @example 50 */
            limit?: number;
            /** @example 150 */
            total?: number;
            /** @example 3 */
            pages?: number;
        };
        Training: {
            _id: string;
            uuid: string;
            name: string;
            /** @enum {string} */
            kind?: "training" | "inference";
            /** @description The sample suite an inference run is pinned to. */
            suite?: {
                slug: string;
                version: number;
                digest: string;
            };
            /** @description How far an inference run has got. */
            progress?: {
                done: number;
                total: number;
                /** @constant */
                unit: "frame";
            };
            description?: string;
            datasetId?: string;
            /** @description Configuration belonging to this training’s project. */
            configId?: string;
            projectId?: string;
            /** @enum {string} */
            status: "pending" | "running" | "completed" | "failed" | "stalled";
            tags?: string[];
            /** Format: date-time */
            startTime?: string;
            /** Format: date-time */
            endTime?: string;
            metadata?: Record<string, unknown>;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
            /** @description Totals over the run's epochs, on the rows of `GET /trainings`. The costs and `currency` are left out when the run's project has not set its hardware rates. */
            metrics?: {
                totalTime: number;
                epochCount: number;
                maxEpoch: number;
                /** Format: date-time */
                lastEpochTimestamp: string | null;
                cpuCost?: number;
                gpuCost?: number;
                totalCost?: number;
                /** @description ISO code the costs are in. */
                currency?: string;
            };
            /** Format: date-time */
            lastSeenAt?: string;
            dataset?: {
                /** @enum {string} */
                source: "visin" | "hf" | "other";
                id?: string;
                name: string;
                /** @description The version the run used. A Hub commit for a dataset kept on the Hub, otherwise the zip's upload time. */
                revision?: string;
                /** @description For a dataset that is on the Hub and also has a zip on Visin, the zip's upload time. Recorded beside the commit, so a replaced zip is visible on runs that trained on it. */
                archiveRevision?: string;
            };
            /** @description Hugging Face Hub models linked to this run. Visin keeps the pointer, never the bytes. */
            models?: components["schemas"]["ModelReference"][];
            /** @description The researcher's own commentary on the run ("this one used the relabelled night set"), apart from `description`, which says what the run is. Anyone who may write to the run may change it; an empty string removes it. */
            notes?: string;
            provenance?: components["schemas"]["Provenance"];
            /**
             * Format: date-time
             * @description Present only on rows of `GET /trainings/deleted`.
             */
            deletedAt?: string;
            /** @description On dataset-filtered rows of `GET /trainings`, the kinds of output the run recorded. */
            visualizationTypes?: string[];
            /** @description On dataset-filtered rows of `GET /trainings`, each metric's best and last reading. */
            bestMetrics?: {
                /** @description Where the result sits in an epoch, e.g. `val.mean_iou`. */
                path: string;
                /** @enum {string} */
                direction: "higher" | "lower";
                /**
                 * @description `taxonomy` when the project said, `default` when guessed from the name.
                 * @enum {string}
                 */
                directionFrom: "taxonomy" | "default";
                best: {
                    value: number;
                    epoch: number;
                };
                last: {
                    value: number;
                    epoch: number;
                };
            }[];
        };
        /** @description What the run was started from, so it can be reproduced. Filled in by the pipeline's client; a credential in a remote URL is removed on receipt. */
        Provenance: {
            git?: {
                commit: string;
                branch?: string;
                /** @description Uncommitted changes were present, so the commit alone does not name the code that ran. */
                dirty?: boolean;
                remote?: string;
            };
            /** @description The command line, with secrets redacted by the client. */
            command?: string;
            /** @description Installed package versions, by name. */
            packages?: {
                [key: string]: string;
            };
            host?: {
                hostname?: string;
                platform?: string;
                python?: string;
                cuda?: string;
            };
        };
        ModelList: {
            /** @constant */
            success: true;
            data: components["schemas"]["ModelReference"][];
        };
        /**
         * @description Which bytes were scored. A Hub checkpoint is its repo, a full commit and optionally a file; a local one is
         *     the SHA-256 of the weights that were loaded, never a path.
         */
        Checkpoint: {
            /** @constant */
            kind: "human";
            label: string;
        } | {
            /** @constant */
            kind: "hf";
            /** @example acme/clftv2 */
            repo: string;
            /** @description The full 40-character commit hash. */
            commit: string;
            path?: string;
        } | {
            /** @constant */
            kind: "local";
            sha256: string;
            label: string;
        };
        ValidationReason: {
            /**
             * @description A stable code, listed with how to fix it in the Evaluations guide.
             * @example missing-condition
             */
            code: string;
            /**
             * @description What it is about.
             * @example night
             */
            detail?: string;
        };
        ValidationReport: {
            /**
             * @description The rules that judged it.
             * @constant
             */
            version: 2;
            /**
             * @description How much the evaluator reported about the run. It labels a result and never decides whether it is ranked.
             *     `observed`: it sent the data, the protocol digest and its own package and version, and each matched the
             *     suite. `reported`: ranked on the submitter's word, with none or only some of that evidence (what was sent
             *     matched). `attested`: a manager promoted an old result and vouched for it; nothing was observed, and none
             *     is invented. `none`: no suite. Every level is the submitter's word, never verified.
             * @enum {string}
             */
            evidence: "observed" | "reported" | "attested" | "none";
            /**
             * @description `eligible` may be ranked. `incomplete` lacks something the suite requires. `incompatible` measured
             *     something other than the suite measures. `exploratory` named no suite. `legacy-unverified` predates suites.
             * @enum {string}
             */
            state: "eligible" | "incomplete" | "incompatible" | "exploratory" | "legacy-unverified";
            reasons: components["schemas"]["ValidationReason"][];
            warnings: components["schemas"]["ValidationReason"][];
            /** @description Present when eligible. Per condition and overall, for each metric the suite names. */
            scores?: {
                conditions?: {
                    [key: string]: {
                        [key: string]: number;
                    };
                };
                overall?: {
                    [key: string]: number;
                };
            };
        };
        /**
         * @description What was reported about the run. `observed` carries the evaluator's own evidence, which the suite is compared
         *     against; `attested` records the manager who promoted an old result and the checkpoint and counts they
         *     supplied. A promoted result never carries observed fields, because none were observed.
         */
        EvaluationEvidence: {
            /** @constant */
            kind: "observed";
            /** @description The data actually scored, in the shape a suite pins it. */
            data?: {
                /** @enum {string} */
                kind?: "visin" | "hf" | "external";
                archiveSha256?: string;
                repo?: string;
                commit?: string;
                manifestSha256?: string;
            };
            /** @description The digest of the protocol file the evaluator ran. */
            protocolDigest?: string;
            evaluator?: {
                package?: string;
                version?: string;
            };
            classes?: {
                scored?: string[];
                ignored?: string[];
            };
        } | {
            /** @constant */
            kind: "attested";
            /** @description The manager who promoted it. */
            by?: string;
            /** Format: date-time */
            at: string;
            evaluationId: string;
            claims: {
                checkpoint?: components["schemas"]["Checkpoint"];
                sampleCounts?: {
                    [key: string]: number;
                };
            };
        };
        /**
         * @description What a reader may see depends on who they are. Someone in the project (who can add to it) sees everything. Anyone
         *     else who can read it, because it is public, sees only results a manager published, without `ownerId`, without
         *     who vouched for an attested result, and with only the evaluator of the run's `provenance`.
         */
        Evaluation: {
            _id: string;
            /** @description The writer's id, unique within the project. */
            uuid: string;
            projectId: string;
            /** @description Who recorded it. Left out for a reader who is not in the project. */
            ownerId?: string;
            checkpoint?: components["schemas"]["Checkpoint"];
            /** @description `hf:<repo>@<commit>:<path>` or `sha256:<digest>`. Evaluations with one key are the same model. */
            checkpointKey?: string;
            /** @description Where the checkpoint came from. It says nothing about which bytes were scored. */
            source?: {
                trainingId?: string;
                epochUuid?: string;
                epoch?: number;
                /** @description The evaluation it was copied from, when it was promoted. */
                evaluationId?: string;
            };
            /** @description The run it came from, when that run is still live. Only in a list. */
            run?: {
                _id?: string;
                name?: string;
                uuid?: string;
                status?: string;
            };
            /** @description The epoch it was recorded at, when that epoch is still live. Only in a list. */
            epochInfo?: {
                epoch?: number;
                epoch_time?: number;
            };
            /** @description The suite version it was judged on, and that protocol's digest at the time. */
            suite?: {
                id?: string;
                slug?: string;
                version?: number;
                digest?: string;
            };
            /** @enum {string} */
            status: "completed" | "failed";
            sampleCounts?: {
                [key: string]: number;
            };
            /** @description SHA-256 of the canonical sample rows for a sample-scored evaluation. */
            samplesDigest?: string;
            evidence?: components["schemas"]["EvaluationEvidence"];
            /**
             * Format: date-time
             * @description When the writer says it ran.
             */
            executedAt?: string;
            /**
             * Format: date-time
             * @description When the server stored it; this orders attempts.
             */
            receivedAt: string;
            validation: components["schemas"]["ValidationReport"];
            /**
             * Format: date-time
             * @description Present when a manager put this result on its suite's public leaderboard.
             */
            publishedAt?: string;
            /**
             * Format: date-time
             * @description When a manager or an automated job verified this result. Verification does not control visibility.
             */
            verifiedAt?: string;
            /** @description The verifying account; omitted for public readers. */
            verifiedBy?: string;
            /** @description Present when a manager of the suite took it off the suite's leaderboard. */
            hidden?: {
                /** Format: date-time */
                at?: string;
                reason?: string;
            };
            /** @description The evaluation this one corrects. It must be of the same suite and checkpoint. */
            supersedesId?: string;
            /** @description The live correction that replaces this result. It is never ranked or published again. */
            supersededById?: string;
            /** Format: date-time */
            createdAt: string;
            /** @description Only on a single evaluation. The result as sent. */
            results?: {
                [key: string]: unknown;
            };
            /** @description Only on a single evaluation. Submitter-reported; nothing here is verified. */
            provenance?: {
                [key: string]: unknown;
            };
        };
        /**
         * @description What the publisher says about the data a suite scores. A declaration shown beside the results, not part of the
         *     protocol, so it is not hashed and a wrong one is corrected in place. Visin holds no copy of the data, and a
         *     licence listed here is the publisher's word, not something Visin has checked. Absent on a suite means unstated,
         *     which is not permission to use the data.
         */
        DataTerms: {
            license?: {
                /** @description A listed licence id (the Hugging Face Hub spelling), or `other`. */
                id: string;
                name: string;
                /**
                 * Format: uri
                 * @description The licence text. Always set for a listed licence.
                 */
                url?: string;
                /** @description false when the licence forbids commercial use. Absent for `other`. */
                commercial?: boolean;
            };
            /**
             * Format: uri
             * @description Where the data lives and its own terms are accepted.
             */
            sourceUrl?: string;
            /** @description The credit line or citation the data asks for. */
            credit?: string;
        };
        /**
         * @description A suite as an anonymous reader sees it. A Visin dataset is reported only as `{ kind: visin }`: its id and digest
         *     belong to the deployment and are not shown.
         */
        PublicSuite: {
            slug?: string;
            version?: number;
            name?: string;
            description?: string;
            digest?: string;
            /** @constant */
            archived?: true;
            task?: string;
            split?: string;
            /** @description What the data is. `visin` carries nothing else; `hf` a repo and commit; `external` a label. */
            data?: {
                /** @enum {string} */
                kind?: "visin" | "hf" | "external";
                repo?: string;
                commit?: string;
                label?: string;
            };
            dataTerms?: components["schemas"]["DataTerms"];
            conditions?: {
                name?: string;
                sampleCount?: number;
            }[];
            headline?: {
                key?: string;
                /** @enum {string} */
                direction?: "max" | "min";
                unit?: string;
            };
            /** @enum {string} */
            aggregation?: "equal-mean-of-conditions" | "sample-weighted-mean" | "pooled";
            evaluator?: {
                package?: string;
                minVersion?: string;
            };
        };
        PublicCheckpoint: {
            /** @constant */
            kind: "human";
            label: string;
        } | {
            /** @constant */
            kind: "hf";
            repo: string;
            commit: string;
            path?: string;
        } | {
            /** @constant */
            kind: "local";
            label: string;
            sha256: string;
        };
        PublicLeaderboard: {
            suite: components["schemas"]["PublicSuite"];
            /** @constant */
            selection: "latest-eligible-completed";
            /** @description The attempts behind the rows shown: every attempt of those checkpoints, published or not. */
            scope: {
                candidates?: number;
            };
            /**
             * @description Evidence is reported by the submitter. Manager or job verification is recorded separately in verifiedAt.
             * @constant
             */
            evidence: "submitter-reported";
            /**
             * Format: date-time
             * @description When this response was computed.
             */
            generatedAt: string;
            pagination: components["schemas"]["Pagination"];
            entries: {
                rank?: number;
                evaluationId?: string;
                checkpoint?: components["schemas"]["PublicCheckpoint"];
                headline?: number;
                worst?: {
                    condition?: string;
                    value?: number;
                };
                gap?: number;
                /** @description The headline metric in each condition. */
                conditions?: {
                    [key: string]: number;
                };
                /** @description How many results this project recorded of this checkpoint on the suite, published or not. */
                attempts?: number;
                /**
                 * @description Whether the evaluator sent complete evidence (observed), less (reported), or a manager vouched for an old result (attested).
                 * @enum {string}
                 */
                evidenceLevel?: "observed" | "reported" | "attested" | "none";
                project?: {
                    name?: string;
                    slug?: string;
                };
                /** Format: date-time */
                executedAt?: string;
                /** Format: date-time */
                publishedAt?: string;
                /** Format: date-time */
                verifiedAt?: string;
            }[];
        };
        PublicEvaluation: {
            evaluationId?: string;
            suite?: components["schemas"]["PublicSuite"];
            checkpoint?: components["schemas"]["PublicCheckpoint"];
            scores?: {
                conditions?: {
                    [key: string]: {
                        [key: string]: number;
                    };
                };
                overall?: {
                    [key: string]: number;
                };
            };
            sampleCounts?: {
                [key: string]: number;
            };
            /** @description Only the evaluator's package, version and commit, when the submitter reported them. */
            evaluator?: {
                package?: string;
                version?: string;
                commit?: string;
            };
            project?: {
                name?: string;
                slug?: string;
            };
            /** @constant */
            evidence?: "submitter-reported";
            /**
             * @description Whether the evaluator sent complete evidence (observed), less (reported), or a manager vouched for an old result (attested).
             * @enum {string}
             */
            evidenceLevel?: "observed" | "reported" | "attested" | "none";
            /** Format: date-time */
            executedAt?: string;
            /** Format: date-time */
            publishedAt?: string;
            /** Format: date-time */
            verifiedAt?: string;
        };
        Pagination: {
            page: number;
            limit: number;
            /** @description Selected summaries across all pages. */
            total: number;
            pages: number;
        };
        Leaderboard: {
            suite: {
                slug?: string;
                version?: number;
                name?: string;
                digest?: string;
                headline?: {
                    key?: string;
                    /** @enum {string} */
                    direction?: "max" | "min";
                    unit?: string;
                };
            };
            /**
             * @description One evaluation per checkpoint, the latest eligible completed one by server arrival time. Never the best repeat.
             * @constant
             */
            selection: "latest-eligible-completed";
            /** @description The pool that was ranked. A rank is a position within it, not among everything ever run. */
            scope: {
                candidates?: number;
                /**
                 * @description The complete authorized pool is always ranked.
                 * @constant
                 */
                truncated?: false;
            };
            pagination: components["schemas"]["Pagination"];
            unrankedPagination: components["schemas"]["Pagination"];
            /** @description Best first. Ties share a rank, and the next rank skips ("1, 2, 2, 4"). */
            entries: {
                evaluationId?: string;
                uuid?: string;
                rank?: number;
                /** @description How many evaluations of this checkpoint were recorded, of any outcome. */
                attempts?: number;
                checkpointKey?: string;
                checkpoint?: components["schemas"]["Checkpoint"];
                /**
                 * @description How much the evaluator reported; see `validation.evidence`.
                 * @enum {string}
                 */
                evidenceLevel?: "observed" | "reported" | "attested" | "none";
                project?: {
                    _id?: string;
                    name?: string;
                    slug?: string;
                };
                /** Format: date-time */
                receivedAt?: string;
                summary?: {
                    headline?: {
                        key?: string;
                        value?: number;
                        /** @enum {string} */
                        direction?: "max" | "min";
                        unit?: string;
                    };
                    /** @description The condition the headline is worst on, which for a `min` metric is its highest value. */
                    worst?: {
                        condition?: string;
                        value?: number;
                    };
                    /** @description How far the worst condition falls short of the overall figure. */
                    gap?: number;
                };
            }[];
            /** @description Checkpoints with attempts but none eligible, with the latest attempt's reasons. */
            unranked: {
                evaluationId?: string;
                uuid?: string;
                checkpointKey?: string;
                state?: string;
                attempts?: number;
                reasons?: components["schemas"]["ValidationReason"][];
            }[];
        };
        /**
         * @description What decides a score: the data, the conditions with their sample counts, the metrics and which way is
         *     better, and how the overall figure is formed. It is hashed into the suite's `digest`, so changing any
         *     field is a new version. The request form is `#/SuiteProtocol` in `generated/request-schemas.json`.
         *     For a sample-derived metric, `filter` optionally maps categorical attribute keys to declared values;
         *     only matching samples contribute to that metric. `sampleCounts` still counts all rows in each condition.
         *     False-accept and false-reject metrics may specify `missingValue` to treat absent predictions as an
         *     explicitly declared non-abstaining field value; without it, absent predictions are excluded.
         */
        SuiteProtocol: {
            [key: string]: unknown;
        };
        Suite: {
            _id: string;
            /** @example clftv2-test */
            slug: string;
            /** @example 1 */
            version: number;
            name: string;
            description?: string;
            /** @description The project that published it, and whose access rules apply. */
            projectId: string;
            /**
             * @description `public` lets anyone read the protocol; it grants nothing in the project.
             * @enum {string}
             */
            visibility: "private" | "public";
            /**
             * @description Who may publish results to its public leaderboard. `open`: a manager of any public project. `members`: only
             *     the project that owns the suite. `approval`: any public project; managers review unverified submissions.
             *     Verification is a label and does not control visibility.
             * @enum {string}
             */
            submissions: "open" | "members" | "approval";
            dataTerms?: components["schemas"]["DataTerms"];
            createdBy: string;
            protocol: components["schemas"]["SuiteProtocol"];
            /** @description SHA-256 of the canonical protocol. Two suites with one digest score identically. */
            digest: string;
            /**
             * Format: date-time
             * @description Present once archived. New evaluations are refused; the suite and its results stay readable.
             */
            archivedAt?: string;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
        };
        /** @description A published result as a manager of the suite sees another project's, with only what the public sees. */
        Submission: {
            evaluationId?: string;
            checkpoint?: components["schemas"]["PublicCheckpoint"];
            project?: {
                name?: string;
                slug?: string;
            };
            headline?: {
                key?: string;
                value?: number;
                unit?: string;
            };
            /** Format: date-time */
            publishedAt?: string;
            hidden?: {
                /** Format: date-time */
                at?: string;
                reason?: string;
            };
        };
        /** @description A model linked to a run, either a pointer to a Hugging Face repo or a file this deployment keeps. */
        ModelReference: components["schemas"]["HubModelReference"] | components["schemas"]["StoredModelReference"];
        HubModelReference: {
            _id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            provider: "hf";
            /** @enum {string} */
            kind: "model";
            /**
             * @description The Hub repo id, `org/name`.
             * @example acme/clftv2-zod
             */
            repo: string;
            /** @description The full commit hash the run produced. Never a branch or tag, so the link keeps naming the same bytes. */
            revision: string;
            /** @description A file or folder inside the repo, when the model is not all of it. */
            path?: string;
            /** @description The epoch the checkpoint came from. */
            epoch?: number;
            /** @description A demo Space on the Hub where anyone can try the model, `org/name`. Set with `PATCH /trainings/{id}/models/{modelId}`. */
            space?: string;
            /** Format: date-time */
            addedAt: string;
        };
        /** @description A checkpoint this deployment keeps. It is served (`GET /trainings/{id}/models/{modelId}/file`) once `status` is `ready` and a `license` is stated. */
        StoredModelReference: {
            _id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            provider: "visin";
            /** @enum {string} */
            kind: "model";
            /** @description The stored file, as `POST /trainings/{id}/models/upload-url` returned it. */
            fileId: string;
            filename?: string;
            /** @enum {string} */
            format: "pth" | "onnx";
            epoch?: number;
            /** @description Bytes. */
            size?: number;
            /** @description The digest of the stored file, recorded when `status` becomes `ready`. */
            sha256?: string;
            /** @description For an ONNX export, the digest of the `.pth` it was made from. Both formats of one checkpoint are the same model to evaluations and leaderboards. */
            sourceSha256?: string;
            /**
             * @description `verifying` until the file has been read once; `failed` says why in `verifyError`.
             * @enum {string}
             */
            status?: "verifying" | "ready" | "failed";
            verifyError?: string;
            /** @description What the publisher declares the model is licensed under. Absent means not stated, and the file is not served. */
            license?: Record<string, unknown>;
            credit?: string;
            /** @description What the weights record about the network and its input (backbone, classes, resize, normalisation). Kept as sent. */
            modelInfo?: Record<string, unknown>;
            /** @description For an ONNX export, how far it is from the `.pth` it came from, on the frames it was checked on. */
            parity?: {
                maxAbsDiff?: number;
                argmaxMismatchFraction?: number;
                frames?: number;
            };
            /** Format: date-time */
            verifiedAt?: string;
            /** Format: date-time */
            addedAt: string;
        };
        Epoch: {
            _id?: string;
            trainingId?: string;
            training_uuid?: string;
            epoch_uuid?: string;
            epoch?: number;
            /** Format: date-time */
            timestamp?: string;
            /** @description What the epoch reported, as sent. Conditions, classes and metrics are discovered from it. */
            results?: Record<string, unknown>;
            learning_rate?: number;
            /** @description Seconds the epoch took */
            epoch_time?: number;
            metadata?: Record<string, unknown>;
            /** Format: date-time */
            createdAt?: string;
            /** Format: date-time */
            updatedAt?: string;
        };
        Configuration: {
            _id?: string;
            uuid?: string;
            name?: string;
            trainingId?: string;
            config?: Record<string, unknown>;
            /** Format: date-time */
            createdAt?: string;
        };
        Visualization: {
            _id?: string;
            visualization_uuid?: string;
            epoch_uuid?: string;
            training_uuid?: string;
            type?: string;
            filename?: string;
            /** @description file-service storage path for the file. */
            fileId?: string;
            signedUrl?: string;
            /** Format: date-time */
            signedUrlExpiresAt?: string;
            /** Format: date-time */
            createdAt?: string;
        };
        Benchmark: {
            _id?: string;
            name?: string;
            model?: string;
            dataset?: string;
            metrics?: Record<string, unknown>;
            /** Format: date-time */
            createdAt?: string;
            benchmark_uuid?: string;
        };
        Comparison: {
            _id?: string;
            uuid?: string;
            name?: string;
            description?: string;
            /**
             * @description What `itemIds` name
             * @enum {string}
             */
            type?: "trainings" | "tests" | "benchmarks" | "epochs";
            itemIds?: string[];
            projectId?: string;
            ownerId?: string;
            metadata?: Record<string, unknown>;
            /** Format: date-time */
            createdAt?: string;
            /** Format: date-time */
            updatedAt?: string;
        };
        PublicProjectCard: {
            id: string;
            name: string;
            slug?: string;
            description?: string;
            owner: components["schemas"]["ResourceOwner"];
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
            /**
             * Format: date-time
             * @description When anything last happened in it; a project older than that field reads as its last edit
             */
            lastActivityAt: string;
            /** @description Runs in the project */
            runs: number;
            /**
             * Format: date-time
             * @description When the latest run started; absent with no runs
             */
            lastRunAt?: string;
            /** @description A picture for the card, short-lived. The one the owner chose, else the cover of the public dataset most of its runs trained on. Absent when there is neither. */
            coverUrl?: string;
        };
        /** @description One name on a paper's author list, as the paper prints it. */
        PaperAuthor: {
            name: string;
            /**
             * @description Present when the name is linked to a Visin account. `confirmed`: that person accepted. `pending`: they have not
             *     answered yet, which only the paper's managers and that person are told.
             * @enum {string}
             */
            status?: "confirmed" | "pending";
            /** @description The linked account, as far as its owner agreed to be shown. Only an id when their profile is hidden. */
            user?: {
                id: string;
                handle?: string;
                name?: string;
                picture?: string;
            };
        };
        /**
         * @description A result the paper cites. When it is no longer public, `available` is false and nothing about it is shown, except
         *     to the paper's managers, who also get its `ref`.
         */
        PaperResult: {
            /** @enum {string} */
            kind: "project" | "training" | "leaderboard";
            available: boolean;
            /** @description A project id, a run id, or `slug@version` for a leaderboard. */
            ref?: string;
            name?: string;
            /** @description Where in the paper it is used: "Table 2". */
            note?: string;
            project?: components["schemas"]["ActivityProject"];
        };
        PaperPermissions: {
            read: boolean;
            contribute: boolean;
            manage: boolean;
            own: boolean;
        };
        /** @description A paper as a list shows it. */
        PaperCard: {
            id: string;
            title: string;
            /** @description The start of the abstract. */
            abstract?: string;
            authors: components["schemas"]["PaperAuthor"][];
            venue?: string;
            year?: number;
            arxivId?: string;
            doi?: string;
            tags: string[];
            owner: components["schemas"]["ResourceOwner"];
            /** @enum {string} */
            visibility: "private" | "public";
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
            /** Format: date-time */
            trashedAt?: string;
            permissions?: components["schemas"]["PaperPermissions"];
            results: {
                cited: number;
                /** @description How many of them are public now. */
                available: number;
            };
        };
        Paper: {
            id: string;
            title: string;
            abstract?: string;
            authors: components["schemas"]["PaperAuthor"][];
            venue?: string;
            year?: number;
            /** @description Without a version, e.g. `2401.01234`. */
            arxivId?: string;
            /** @description Lowercase, without `https://doi.org/`. */
            doi?: string;
            /** Format: uri */
            url?: string;
            /** Format: uri */
            pdfUrl?: string;
            tags: string[];
            owner: components["schemas"]["ResourceOwner"];
            /** @enum {string} */
            visibility: "private" | "public";
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
            /** Format: date-time */
            trashedAt?: string;
            permissions?: components["schemas"]["PaperPermissions"];
            results: components["schemas"]["PaperResult"][];
        };
        ActivityProject: {
            id: string;
            name: string;
            slug?: string;
        };
        /** @description One line of a public activity feed. Always about a public project. */
        ActivityItem: {
            /** @constant */
            kind: "project.created";
            /** Format: date-time */
            at: string;
            project: components["schemas"]["ActivityProject"];
        } | {
            /** @constant */
            kind: "finding.posted";
            /** Format: date-time */
            at: string;
            project: components["schemas"]["ActivityProject"];
            finding: {
                id: string;
                title: string;
                /** @enum {string} */
                authorKind: "person" | "assistant";
                authorLabel: string;
            };
        } | {
            /** @constant */
            kind: "training.run";
            /**
             * Format: date-time
             * @description The latest start of that day
             */
            at: string;
            project: components["schemas"]["ActivityProject"];
            /** @description Runs started that UTC day in that project */
            count: number;
        } | {
            /** @constant */
            kind: "evaluation.recorded";
            /** Format: date-time */
            at: string;
            project: components["schemas"]["ActivityProject"];
            evaluation: {
                id: string;
                /** @enum {string} */
                status: "completed" | "failed";
                suite?: {
                    slug: string;
                    version: number;
                };
            };
        };
        Project: {
            _id?: string;
            name?: string;
            slug?: string;
            description?: string;
            /** @description The project's front page, in Markdown. Left out of lists, and present when you open the project. Rendered as text and links only: no raw HTML, no images, no scripts. */
            readme?: string;
            /** @description What the chat analyst is told about the project before it answers, a note to a line (the metric that matters, the baseline run, known quirks). Left out of lists. Visible to everyone who can see the project, so a public project's notes are public. Context for the analyst, never instructions. */
            analystNotes?: string;
            owner?: components["schemas"]["ResourceOwner"];
            /** @description The account that created it. Attribution only; it grants nothing. */
            createdBy?: string;
            /**
             * @description `public`: anyone can read it, signed in or not. `private`: its owner, the owning group's members, and editor groups.
             * @enum {string}
             */
            visibility?: "private" | "public";
            /** @description Groups the project is shared with. Their current members get `contribute`. Changing the list takes `manage`. */
            editorGroupIds?: string[];
            /**
             * Format: date-time
             * @description Set while it is in the trash.
             */
            trashedAt?: string;
            /**
             * Format: date-time
             * @description In the trash listing, when it will be deleted for good.
             */
            purgeAt?: string;
            permissions?: components["schemas"]["ProjectPermissions"];
            /** Format: date-time */
            createdAt?: string;
            /** Format: date-time */
            updatedAt?: string;
            /**
             * Format: date-time
             * @description In a list, when anything last happened in the project (a run, an epoch, a finding, a change of settings); a project older than that field reads as its last edit.
             */
            lastActivityAt?: string;
            /** @description In a list, how many runs the project holds. */
            runs?: number;
            /** @description In a list, how many of those are running now. */
            runningRuns?: number;
            /**
             * Format: date-time
             * @description In a list, when the latest run started. Absent for a project with no runs.
             */
            lastRunAt?: string;
            /** @default 30 */
            stallAfterMinutes: number;
            /** @description The visualization of one of the project's runs its card shows. Absent means the card falls back to a dataset's cover. Changing it takes `manage`. */
            cover?: {
                visualizationUuid: string;
            };
            /** @description The picture its card shows, short-lived: from `cover`, or else the cover of the dataset most of its runs trained on as the caller may see it. Absent when there is neither. */
            coverUrl?: string;
            /** @description Where the project keeps its big files. Absent means `visin`. Changing it takes `manage`. */
            storage?: {
                /**
                 * @description `visin`: everything stays on this deployment, and a run's links to Hub models and its references to Hub datasets (`dataset.source: hf`) are refused with `409`. `hf`: runs may link Hugging Face Hub models and train on Hub datasets. A Visin dataset that is itself kept on the Hub is governed by the dataset, not by this setting.
                 * @enum {string}
                 */
                provider: "visin" | "hf";
                /** @description What the provider keeps about the project, validated by that provider. Replaces the whole setting, so leaving it out clears it. */
                settings?: {
                    /** @description For `hf`, the Hub user or organisation a pipeline should create repos under by default. */
                    namespace?: string;
                };
            };
        };
        /** @description A person, or a group whose members' current roles decide who may do what. */
        ResourceOwner: {
            /** @enum {string} */
            kind: "user" | "group";
            id: string;
            /** @description A group's name, when you are in it; a person's name, as they agreed to show it. */
            name?: string;
            /** @description A person's handle, the address of their public page (/u/{handle}). Absent when they hid their profile. */
            handle?: string;
            /**
             * Format: uri
             * @description A person's avatar, when they have one and agreed to show it.
             */
            picture?: string;
        };
        /**
         * @description What you may do with the project. Each level includes the ones before it.
         *     `read`: see it. `contribute`: add runs, results and findings, and change your own
         *     (a group member, or an editor group). `manage`: settings, anyone's runs, the
         *     trash (a group admin). `own`: who can see it, transfer, restore or delete it for
         *     good (its owner, or the owning group's owner).
         */
        ProjectPermissions: {
            read?: boolean;
            contribute?: boolean;
            manage?: boolean;
            own?: boolean;
        };
        Finding: {
            _id: string;
            projectId: string;
            trainingId?: string;
            title: string;
            /** @description Markdown. */
            body: string;
            /** @description What to change for the next run. Kept apart from `body`; the LaTeX export writes it commented out. */
            recommendations?: string;
            /** Format: date-time */
            createdAt: string;
            /**
             * @description Shown, never inferred, so a reader knows whether software wrote this.
             * @enum {string}
             */
            authorKind: "person" | "assistant";
            authorLabel: string;
            /** @description The runs the conclusion draws on. */
            trainingIds: string[];
            /** @description The same runs, named, minus any the reader may not see. */
            citedTrainings: {
                _id: string;
                name: string;
                status: string;
            }[];
        };
        /** @enum {string} */
        kind: "project" | "training" | "comparison" | "benchmark" | "evaluation";
        ids: string;
        project: string;
        training: string;
        limit: number;
        before: string;
        CreateFindingBody: {
            sourceId?: string;
            project: string;
            training?: string;
            title: string;
            body: string;
            recommendations?: string;
            trainingIds?: string[];
        };
        selectBy: string;
        /** @enum {string} */
        direction: "max" | "min";
        metrics: string;
        page: number;
        "properties-limit": number;
        search: string;
        status: string;
        datasetId: string;
        dataset: string;
        projectId: string;
        /** @enum {string} */
        access: "contribute";
        tags: string | string[];
        excludeTags: string | string[];
        "properties-ids": string | string[];
        /**
         * @default updatedAt
         * @enum {string}
         */
        sortBy: "name" | "status" | "createdAt" | "updatedAt" | "epochCount" | "totalTime" | "cpuCost" | "gpuCost" | "totalCost";
        /**
         * @default desc
         * @enum {string}
         */
        order: "asc" | "desc";
        CreateTrainingBody: {
            uuid?: string;
            name: string;
            /**
             * @default training
             * @enum {string}
             */
            kind: "training" | "inference";
            suite?: {
                slug: string;
                version: number;
            };
            progress?: {
                done: number;
                total: number;
                /** @constant */
                unit: "frame";
            };
            description?: string;
            datasetId?: string;
            dataset?: {
                /** @enum {string} */
                source: "visin" | "hf" | "other";
                id?: string;
                name: string;
                revision?: string;
                archiveRevision?: string;
            };
            configId?: string;
            projectId?: string;
            notes?: string;
            provenance?: {
                git?: {
                    commit: string;
                    branch?: string;
                    dirty?: boolean;
                    remote?: string;
                };
                command?: string;
                packages?: {
                    [key: string]: string;
                };
                host?: {
                    hostname?: string;
                    platform?: string;
                    python?: string;
                    cuda?: string;
                };
            };
            /** @default pending */
            status: string;
            tags?: string | string[];
            /** Format: date-time */
            startTime?: string;
            /** Format: date-time */
            endTime?: string;
            metadata?: unknown;
        };
        /** @default 1 */
        "properties-page": number;
        /** @default 100 */
        "ListRunSamplesQuery-properties-limit": number;
        attrs: string;
        fields: string;
        RunSampleBatch: {
            samples: {
                id: string;
                attrs: {
                    [key: string]: string | number | boolean | number[];
                };
                fields: {
                    [key: string]: string;
                };
                abstained?: boolean;
                parseFailed?: boolean;
                raw?: string;
                latencyMs?: number;
            }[];
        };
        "properties-projectId": string;
        "properties-datasetId": string;
        CompareTrainingsBody: {
            trainingIds: string[];
        };
        UpdateTrainingBody: {
            name?: string;
            progress?: {
                done: number;
                total: number;
                /** @constant */
                unit: "frame";
            };
            description?: string;
            datasetId?: string;
            dataset?: {
                /** @enum {string} */
                source: "visin" | "hf" | "other";
                id?: string;
                name: string;
                revision?: string;
                archiveRevision?: string;
            };
            configId?: string;
            notes?: string;
            provenance?: {
                git?: {
                    commit: string;
                    branch?: string;
                    dirty?: boolean;
                    remote?: string;
                };
                command?: string;
                packages?: {
                    [key: string]: string;
                };
                host?: {
                    hostname?: string;
                    platform?: string;
                    python?: string;
                    cuda?: string;
                };
            };
            status?: string;
            tags?: string | string[];
            /** Format: date-time */
            startTime?: string;
            /** Format: date-time */
            endTime?: string;
            metadata?: unknown;
        };
        /** @default 30 */
        "GetDeletedTrainingsQuery-properties-limit": number;
        /**
         * @default epoch
         * @enum {string}
         */
        "properties-sortBy": "epoch" | "createdAt" | "updatedAt" | "timestamp";
        /**
         * @default asc
         * @enum {string}
         */
        "properties-order": "asc" | "desc";
        sample: number;
        CreateEpochBody: {
            trainingId: string;
            training_uuid: string;
            epoch_uuid?: string;
            system_info?: unknown;
            epoch: number;
            /** Format: date-time */
            timestamp?: string;
            results: unknown;
            learning_rate?: number;
            epoch_time?: number;
            metadata?: unknown;
        };
        CreateEpochsBatchBody: {
            epochs: {
                trainingId: string;
                training_uuid: string;
                epoch_uuid?: string;
                epoch: number;
                /** Format: date-time */
                timestamp?: string;
                results: unknown;
                learning_rate?: number;
                epoch_time?: number;
                metadata?: unknown;
            }[];
        };
        CreateEpochFromJsonBody: {
            trainingId?: string;
            training_uuid?: string;
            epoch_uuid?: string;
            epoch: number;
            /** Format: date-time */
            timestamp?: string;
            results: unknown;
            learning_rate?: number;
            epoch_time?: number;
            metadata?: unknown;
        };
        UpdateEpochBody: {
            /** Format: date-time */
            timestamp?: string;
            results?: unknown;
            learning_rate?: number;
            epoch_time?: number;
            metadata?: unknown;
        };
        /**
         * @default createdAt
         * @enum {string}
         */
        "GetAllConfigsQuery-properties-sortBy": "createdAt" | "updatedAt" | "config_uuid";
        CreateConfigBody: {
            config_uuid?: string;
            summary: unknown;
            config_data: unknown;
            config_name?: string;
            metadata?: unknown;
            projectId?: string;
        };
        CreateConfigFromJsonBody: {
            config_uuid?: string;
            config_data: unknown;
            Summary?: string;
            summary?: string;
            config_name?: string;
            metadata?: unknown;
            projectId?: string;
        };
        CreateVisualizationBody: {
            epoch_uuid: string;
            visualization_uuid: string;
            filename: string;
            type: string;
            fileId: string;
            mimetype: string;
            size: number;
            metadata?: unknown;
        };
        GetVisualizationUploadUrlBody: {
            visualization_uuid?: string;
            epoch_uuid: string;
            filename: string;
            type: string;
            mimetype: string;
        };
        training_uuid: string;
        epoch_uuid: string;
        type: string;
        /** @default 50 */
        "GetVisualizationsByTrainingQuery-properties-limit": number;
        /** @default true */
        includeUrls: string;
        perTraining: number;
        epoch: number;
        "properties-search": string;
        /**
         * @default timestamp
         * @enum {string}
         */
        "GetBenchmarksQuery-properties-sortBy": "createdAt" | "updatedAt" | "timestamp";
        CreateBenchmarkBody: {
            benchmark_uuid?: string;
            /** Format: date-time */
            timestamp: string;
            system_info: {
                cpu_count: number;
                cpu_count_logical: number;
                memory_total_gb: number;
            } & {
                [key: string]: unknown;
            };
            results: {
                [key: string]: unknown;
            }[];
            training_uuid?: string;
            epoch_uuid?: string;
            epoch?: number;
        };
        UpdateBenchmarkBody: {
            /** Format: date-time */
            timestamp?: string;
            system_info?: {
                [key: string]: unknown;
            };
            results?: {
                [key: string]: unknown;
            }[];
            training_uuid?: string;
            epoch_uuid?: string;
            epoch?: number;
        };
        /** @enum {string} */
        "properties-type": "trainings" | "tests" | "benchmarks" | "epochs";
        /**
         * @default updatedAt
         * @enum {string}
         */
        "GetComparisonsQuery-properties-sortBy": "name" | "type" | "createdAt" | "updatedAt" | "uuid" | "itemCount";
        CreateComparisonBody: {
            uuid?: string;
            name: string;
            description?: string;
            /** @enum {string} */
            type: "trainings" | "tests" | "benchmarks" | "epochs";
            itemIds: string[];
            projectId?: string;
            metadata?: unknown;
        };
        UpdateComparisonBody: {
            name?: string;
            description?: string;
            itemIds?: string[];
            metadata?: unknown;
        };
        owner: "me" | string;
        user: string;
        /**
         * @default createdAt
         * @enum {string}
         */
        "GetProjectsQuery-properties-sortBy": "name" | "createdAt" | "updatedAt" | "lastActivityAt";
        /**
         * @default desc
         * @enum {string}
         */
        sortOrder: "asc" | "desc";
        CreateProjectBody: {
            name: string;
            description?: string;
            editorGroupIds?: string[];
            /**
             * @default private
             * @enum {string}
             */
            visibility: "private" | "public";
            owner?: {
                /** @enum {string} */
                kind: "user" | "group";
                id: string;
            };
            taxonomy?: {
                conditionLabel?: string;
                conditions?: {
                    key: string;
                    label?: string;
                    color?: string;
                    order?: number;
                }[];
                classes?: {
                    key: string;
                    label?: string;
                    color?: string;
                    order?: number;
                }[];
                metrics?: {
                    key: string;
                    label?: string;
                    description?: string;
                    /** @enum {string} */
                    direction?: "higher" | "lower";
                    decimals?: number;
                    /** @enum {string} */
                    format?: "number" | "percent" | "ms" | "fps";
                }[];
                primaryMetric?: string;
                overallMetrics?: string[];
                /** @enum {string} */
                taskType?: "segmentation" | "detection" | "classification" | "other";
                exportPathPrefix?: string;
            };
            stallAfterMinutes?: number;
            costing?: {
                cpuRatePerHour?: number;
                gpuRatePerHour?: number;
                currency?: string;
            };
            storage?: {
                /** @constant */
                provider: "visin";
            } | {
                /** @constant */
                provider: "hf";
                settings?: {
                    namespace?: string;
                };
            };
        };
        UpdateProjectBody: {
            name?: string;
            description?: string;
            readme?: string;
            analystNotes?: string;
            editorGroupIds?: string[];
            /** @enum {string} */
            visibility?: "private" | "public";
            slug?: string;
            taxonomy?: {
                conditionLabel?: string;
                conditions?: {
                    key: string;
                    label?: string;
                    color?: string;
                    order?: number;
                }[];
                classes?: {
                    key: string;
                    label?: string;
                    color?: string;
                    order?: number;
                }[];
                metrics?: {
                    key: string;
                    label?: string;
                    description?: string;
                    /** @enum {string} */
                    direction?: "higher" | "lower";
                    decimals?: number;
                    /** @enum {string} */
                    format?: "number" | "percent" | "ms" | "fps";
                }[];
                primaryMetric?: string;
                overallMetrics?: string[];
                /** @enum {string} */
                taskType?: "segmentation" | "detection" | "classification" | "other";
                exportPathPrefix?: string;
            } | null;
            stallAfterMinutes?: number;
            costing?: {
                cpuRatePerHour?: number;
                gpuRatePerHour?: number;
                currency?: string;
            } | null;
            storage?: {
                /** @constant */
                provider: "visin";
            } | {
                /** @constant */
                provider: "hf";
                settings?: {
                    namespace?: string;
                };
            };
            cover?: {
                visualizationUuid: string;
            } | null;
        };
        TransferProjectBody: {
            owner: {
                /** @enum {string} */
                kind: "user" | "group";
                id: string;
            };
        };
        ModelLink: {
            /** @constant */
            provider: "hf";
            /**
             * @default model
             * @constant
             */
            kind: "model";
            repo: string;
            revision: string;
            path?: string;
            epoch?: number;
        } | {
            /** @constant */
            provider: "visin";
            /**
             * @default model
             * @constant
             */
            kind: "model";
            fileId: string;
            /** @enum {string} */
            format: "pth" | "onnx";
            epoch?: number;
            license?: {
                /** @enum {string} */
                id: "cc0-1.0" | "cc-by-4.0" | "cc-by-sa-4.0" | "cc-by-nd-4.0" | "cc-by-nc-4.0" | "cc-by-nc-sa-4.0" | "cc-by-nc-nd-4.0" | "cc-by-3.0" | "cc-by-sa-3.0" | "odc-by" | "odbl" | "pddl" | "cdla-permissive-2.0" | "cdla-sharing-1.0" | "apache-2.0" | "mit" | "bsd-2-clause" | "bsd-3-clause" | "gpl-3.0";
            } | {
                /** @constant */
                id: "other";
                name: string;
                url?: string;
            };
            credit?: string;
            sha256?: string;
            sourceSha256?: string;
            modelInfo?: {
                [key: string]: unknown;
            };
            parity?: {
                maxAbsDiff: number;
                argmaxMismatchFraction: number;
                frames: number;
            };
        };
        ModelUploadBody: {
            /** @enum {string} */
            format: "pth" | "onnx";
            size?: number;
        };
        ModelDemoBody: {
            space: string | null;
        };
        "ListModelsQuery-properties-search": string;
        metric: string;
        /**
         * @default max
         * @enum {string}
         */
        "properties-direction": "max" | "min";
        /**
         * @default addedAt
         * @enum {string}
         */
        "ListModelsQuery-properties-sortBy": "addedAt" | "best";
        /** @default 30 */
        "ListModelsQuery-properties-limit": number;
        /** @default 100 */
        "RecordedLeaderboardQuery-properties-limit": number;
        /**
         * @default all
         * @enum {string}
         */
        verification: "all" | "verified" | "unverified";
        "properties-metric": string;
        "RecordedLeaderboardQuery-properties-projectId": string;
        VerifyEvaluationBody: {
            verified: boolean;
        };
        "ListEvaluationsQuery-properties-projectId": string;
        suite: string;
        checkpointKey: string;
        /** @enum {string} */
        state: "eligible" | "incomplete" | "incompatible" | "exploratory" | "legacy-unverified";
        /** @enum {string} */
        "properties-status": "completed" | "failed";
        trainingId: string;
        trainingUuid: string;
        epochUuids: string;
        /**
         * @default receivedAt
         * @enum {string}
         */
        "ListEvaluationsQuery-properties-sortBy": "receivedAt" | "executedAt" | "epoch";
        /** @enum {string} */
        include: "results";
        EvaluationBody: {
            projectId?: string;
            uuid?: string;
            suite?: string;
            evidence?: {
                data?: {
                    /** @constant */
                    kind: "visin";
                    archiveSha256: string;
                } | {
                    /** @constant */
                    kind: "hf";
                    repo: string;
                    commit: string;
                } | {
                    /** @constant */
                    kind: "external";
                    manifestSha256: string;
                };
                protocolDigest?: string;
                evaluator?: {
                    package: string;
                    version: string;
                };
                classes?: {
                    scored: string[];
                    /** @default [] */
                    ignored: string[];
                };
            };
            checkpoint?: {
                /** @constant */
                kind: "hf";
                repo: string;
                commit: string;
                path?: string;
            } | {
                /** @constant */
                kind: "local";
                sha256: string;
                label: string;
            } | {
                /** @constant */
                kind: "human";
                label: string;
            };
            source?: {
                trainingUuid?: string;
                epochUuid?: string;
                epoch?: number;
            };
            /**
             * @default completed
             * @enum {string}
             */
            status: "completed" | "failed";
            /** @default {} */
            results: {
                [key: string]: unknown;
            };
            sampleCounts?: {
                [key: string]: number;
            };
            provenance?: {
                [key: string]: unknown;
            };
            /** Format: date-time */
            executedAt?: string;
            supersedesId?: string;
        };
        PromoteEvaluationBody: {
            evaluationId: string;
            suite: string;
            checkpoint: {
                /** @constant */
                kind: "hf";
                repo: string;
                commit: string;
                path?: string;
            } | {
                /** @constant */
                kind: "local";
                sha256: string;
                label: string;
            } | {
                /** @constant */
                kind: "human";
                label: string;
            };
            sampleCounts: {
                [key: string]: number;
            };
        };
        HideEvaluationBody: {
            reason: string;
        };
        /**
         * @default mine
         * @enum {string}
         */
        scope: "mine" | "trash";
        CreatePaperBody: {
            title: string;
            abstract?: string;
            authors: {
                name: string;
                userId?: string;
            }[];
            venue?: string;
            year?: number;
            arxivId?: string;
            doi?: string;
            url?: string;
            pdfUrl?: string;
            /** @default [] */
            tags: string[];
            /** @default [] */
            results: {
                /** @enum {string} */
                kind: "project" | "training" | "leaderboard";
                ref: string;
                note?: string;
            }[];
            owner?: {
                /** @enum {string} */
                kind: "user" | "group";
                id: string;
            };
            /**
             * @default private
             * @enum {string}
             */
            visibility: "private" | "public";
        };
        UpdatePaperBody: {
            title?: string;
            abstract?: string | null;
            authors?: {
                name: string;
                userId?: string;
            }[];
            venue?: string | null;
            year?: number | null;
            arxivId?: string | null;
            doi?: string | null;
            url?: string | null;
            pdfUrl?: string | null;
            tags?: string[];
            results?: {
                /** @enum {string} */
                kind: "project" | "training" | "leaderboard";
                ref: string;
                note?: string;
            }[];
            /** @enum {string} */
            visibility?: "private" | "public";
        };
        "PaperListQuery-properties-search": string;
        /** @default 10 */
        "PaperListQuery-properties-limit": number;
        q: string;
        /** @default 5 */
        "PaperSearchQuery-properties-limit": number;
        from: number;
        to: number;
        AuthorshipBody: {
            linked: boolean;
        };
        "PublicPapersQuery-properties-search": string;
        "properties-project": string;
        /**
         * @default created
         * @enum {string}
         */
        sort: "created" | "year";
        /** @default 12 */
        "PublicPapersQuery-properties-limit": number;
        slug: string;
        version: number;
        "PublicProjectsQuery-properties-search": string;
        /**
         * @default updated
         * @enum {string}
         */
        "properties-sort": "updated" | "created";
        /** @default 12 */
        "PublicProjectsQuery-properties-limit": number;
        /** @default 5 */
        "PublicFindingsQuery-properties-limit": number;
        "properties-owner": string;
        /** @default 30 */
        "ActivityQuery-properties-limit": number;
        /** @default 100 */
        "LeaderboardPageQuery-properties-limit": number;
        /** @default 100 */
        "LeaderboardQuery-properties-limit": number;
        /** @enum {string} */
        evidence: "observed";
        "PublicBadgeQuery-properties-project": string;
        "EvaluationUuidQuery-properties-projectId": string;
        /** @default outcome */
        field: string;
        class: string;
        size: string;
        role: string;
        a: string;
        b: string;
        reference: string;
        /** @default 20 */
        "JudgeDisagreementsQuery-properties-limit": number;
        "properties-slug": string;
        /**
         * @default false
         * @enum {string}
         */
        includeArchived: "true" | "false";
        CreateSuiteBody: {
            slug: string;
            version: number;
            name: string;
            description?: string;
            projectId: string;
            /** @enum {string} */
            visibility?: "private" | "public";
            /** @enum {string} */
            submissions?: "open" | "members" | "approval";
            dataTerms?: {
                license?: {
                    /** @enum {string} */
                    id: "cc0-1.0" | "cc-by-4.0" | "cc-by-sa-4.0" | "cc-by-nd-4.0" | "cc-by-nc-4.0" | "cc-by-nc-sa-4.0" | "cc-by-nc-nd-4.0" | "cc-by-3.0" | "cc-by-sa-3.0" | "odc-by" | "odbl" | "pddl" | "cdla-permissive-2.0" | "cdla-sharing-1.0" | "apache-2.0" | "mit" | "bsd-2-clause" | "bsd-3-clause" | "gpl-3.0";
                } | {
                    /** @constant */
                    id: "other";
                    name: string;
                    url?: string;
                };
                sourceUrl?: string;
                credit?: string;
            };
            protocol: {
                task: string;
                data: {
                    /** @constant */
                    kind: "visin";
                    datasetId: string;
                    archiveSha256: string;
                } | {
                    /** @constant */
                    kind: "hf";
                    repo: string;
                    commit: string;
                } | {
                    /** @constant */
                    kind: "external";
                    label: string;
                    manifestSha256: string;
                };
                split: string;
                annotationVersion?: string;
                conditions: {
                    name: string;
                    sampleCount: number;
                }[];
                /** @default [] */
                classes: {
                    id: string;
                    name?: string;
                }[];
                /** @default [] */
                ignoredClasses: string[];
                metrics: {
                    key: string;
                    /** @enum {string} */
                    direction: "max" | "min";
                    unit?: string;
                    range?: {
                        min: number;
                        max: number;
                    };
                    headline?: boolean;
                    derivation?: string;
                    missingValue?: string;
                    filter?: {
                        [key: string]: string;
                    };
                }[];
                /** @enum {string} */
                aggregation: "equal-mean-of-conditions" | "sample-weighted-mean" | "pooled";
                /** @default {} */
                input: {
                    sensors?: string[];
                    resolution?: string;
                    preprocessing?: string;
                    postprocessing?: string;
                    calibration?: string;
                };
                evaluator: {
                    package: string;
                    minVersion?: string;
                };
                samples?: {
                    attrs: {
                        key: string;
                        values?: string[];
                    }[];
                    fields: {
                        key: string;
                        values: string[];
                        abstain?: string;
                        required?: boolean;
                        accept?: string[];
                    }[];
                    weight?: string;
                };
                reference?: {
                    samplesDigest: string;
                };
                settings?: {
                    [key: string]: unknown;
                };
            };
        };
        CheckSuiteBody: {
            protocol: {
                task: string;
                data: {
                    /** @constant */
                    kind: "visin";
                    datasetId: string;
                    archiveSha256: string;
                } | {
                    /** @constant */
                    kind: "hf";
                    repo: string;
                    commit: string;
                } | {
                    /** @constant */
                    kind: "external";
                    label: string;
                    manifestSha256: string;
                };
                split: string;
                annotationVersion?: string;
                conditions: {
                    name: string;
                    sampleCount: number;
                }[];
                /** @default [] */
                classes: {
                    id: string;
                    name?: string;
                }[];
                /** @default [] */
                ignoredClasses: string[];
                metrics: {
                    key: string;
                    /** @enum {string} */
                    direction: "max" | "min";
                    unit?: string;
                    range?: {
                        min: number;
                        max: number;
                    };
                    headline?: boolean;
                    derivation?: string;
                    missingValue?: string;
                    filter?: {
                        [key: string]: string;
                    };
                }[];
                /** @enum {string} */
                aggregation: "equal-mean-of-conditions" | "sample-weighted-mean" | "pooled";
                /** @default {} */
                input: {
                    sensors?: string[];
                    resolution?: string;
                    preprocessing?: string;
                    postprocessing?: string;
                    calibration?: string;
                };
                evaluator: {
                    package: string;
                    minVersion?: string;
                };
                samples?: {
                    attrs: {
                        key: string;
                        values?: string[];
                    }[];
                    fields: {
                        key: string;
                        values: string[];
                        abstain?: string;
                        required?: boolean;
                        accept?: string[];
                    }[];
                    weight?: string;
                };
                reference?: {
                    samplesDigest: string;
                };
                settings?: {
                    [key: string]: unknown;
                };
            };
        };
        "SuiteUpdateParams-properties-slug": string;
        "SuiteParams-properties-slug": string;
        "properties-version": "latest" | number;
        UpdateSuiteBody: {
            name?: string;
            description?: string | null;
            /** @enum {string} */
            visibility?: "private" | "public";
            /** @enum {string} */
            submissions?: "open" | "members" | "approval";
            dataTerms?: {
                license?: {
                    /** @enum {string} */
                    id: "cc0-1.0" | "cc-by-4.0" | "cc-by-sa-4.0" | "cc-by-nd-4.0" | "cc-by-nc-4.0" | "cc-by-nc-sa-4.0" | "cc-by-nc-nd-4.0" | "cc-by-3.0" | "cc-by-sa-3.0" | "odc-by" | "odbl" | "pddl" | "cdla-permissive-2.0" | "cdla-sharing-1.0" | "apache-2.0" | "mit" | "bsd-2-clause" | "bsd-3-clause" | "gpl-3.0";
                } | {
                    /** @constant */
                    id: "other";
                    name: string;
                    url?: string;
                };
                sourceUrl?: string;
                credit?: string;
            } | null;
            archived?: boolean;
        };
        /** @default 100 */
        "SuiteLeaderboardQuery-properties-limit": number;
        /** @default 1 */
        unrankedPage: number;
        repo: string;
        /**
         * @default xlsx
         * @enum {string}
         */
        format: "csv" | "xlsx";
    };
    responses: {
        /** @description The request was rejected by validation */
        BadRequest: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description The requested resource does not exist */
        NotFound: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description No credential, or one that is invalid, expired or revoked */
        Unauthorized: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description The credential is valid but may not do this */
        Forbidden: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description The request conflicts with the current state, for example a project whose storage does not allow it */
        Conflict: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description The request failed; the status and message say why */
        Error: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
    };
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    getCapabilities: {
        parameters: {
            query: {
                kind: components["schemas"]["kind"];
                /** @description One to 100 comma-separated ObjectIds */
                ids: components["schemas"]["ids"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Map of resource IDs to write permission */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        success?: boolean;
                        data?: {
                            [key: string]: boolean;
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            default: components["responses"]["Error"];
        };
    };
    getGroups: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Current live group IDs and names */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        success?: boolean;
                        data?: {
                            id?: string;
                            name?: string;
                        }[];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            default: components["responses"]["Error"];
        };
    };
    getFindings: {
        parameters: {
            query?: {
                /** @description Project slug or ID; an inaccessible project returns 403. */
                project?: components["schemas"]["project"];
                /** @description Matches the finding's subject training or a cited training. */
                training?: components["schemas"]["training"];
                limit?: components["schemas"]["limit"];
                /** @description The previous page's final createdAt (UTC ISO timestamp with milliseconds), underscore, and lowercase 24-character ObjectId. */
                before?: components["schemas"]["before"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description One page of visible findings, including visible cited training names. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        data: components["schemas"]["Finding"][];
                    };
                };
            };
            /** @description Invalid limit or cursor. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The selected project is not visible to this caller. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The selected project does not exist. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Error"];
        };
    };
    createFinding: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateFindingBody"];
            };
        };
        responses: {
            /** @description Finding recorded */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        message?: string;
                        data?: components["schemas"]["Finding"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            /** @description The caller cannot edit this project. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getFindingById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The finding, with the cited trainings the caller can see */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Finding"];
                    };
                };
            };
            /** @description The finding's project is not visible to this caller. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    deleteFinding: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Finding deleted */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Success"];
                };
            };
            401: components["responses"]["Unauthorized"];
            /** @description The caller cannot edit this finding's project. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    exportFinding: {
        parameters: {
            query?: {
                selectBy?: components["schemas"]["selectBy"];
                direction?: components["schemas"]["direction"];
                metrics?: components["schemas"]["metrics"];
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The LaTeX source and a suggested file name */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: {
                            /** @example augmentation-helps-at-night.tex */
                            filename: string;
                            tex: string;
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            /** @description The finding's project is not visible to this caller. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getTrainings: {
        parameters: {
            query?: {
                page?: components["schemas"]["page"];
                limit?: components["schemas"]["properties-limit"];
                search?: components["schemas"]["search"];
                status?: components["schemas"]["status"];
                datasetId?: components["schemas"]["datasetId"];
                /** @description Alias for datasetId. Matches both the legacy datasetId and dataset.id references. */
                dataset?: components["schemas"]["dataset"];
                projectId?: components["schemas"]["projectId"];
                /** @description `contribute` keeps only runs in projects you can write to, leaving out other people's public work. */
                access?: components["schemas"]["access"];
                tags?: components["schemas"]["tags"];
                excludeTags?: components["schemas"]["excludeTags"];
                ids?: components["schemas"]["properties-ids"];
                sortBy?: components["schemas"]["sortBy"];
                order?: components["schemas"]["order"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: {
                            trainings?: components["schemas"]["Training"][];
                            pagination?: components["schemas"]["PaginationMeta"];
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            default: components["responses"]["Error"];
        };
    };
    createTraining: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateTrainingBody"];
            };
        };
        responses: {
            /** @description Training created successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Training"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Error"];
        };
    };
    listRunSamples: {
        parameters: {
            query?: {
                page?: components["schemas"]["properties-page"];
                limit?: components["schemas"]["ListRunSamplesQuery-properties-limit"];
                attrs?: components["schemas"]["attrs"];
                fields?: components["schemas"]["fields"];
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A page of samples */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": components["responses"]["Error"];
        };
    };
    postRunSamples: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RunSampleBatch"];
            };
        };
        responses: {
            /** @description The accepted sample count */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": components["responses"]["Error"];
        };
    };
    getBestRun: {
        parameters: {
            query?: {
                /** @description A project’s id or slug */
                projectId?: components["schemas"]["properties-projectId"];
                /** @description A Visin dataset id the runs were trained on */
                datasetId?: components["schemas"]["properties-datasetId"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The best run, or `null` when none can be named */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: {
                            /** @description Runs considered */
                            runs: number;
                            best: {
                                training?: {
                                    _id?: string;
                                    uuid?: string;
                                    name?: string;
                                    status?: string;
                                    projectId?: string;
                                };
                                project?: {
                                    _id?: string;
                                    name?: string;
                                    slug?: string;
                                };
                                metric?: {
                                    /** @example val.mean_iou */
                                    path?: string;
                                    /** @enum {string} */
                                    direction?: "higher" | "lower";
                                    /** @enum {string} */
                                    directionFrom?: "taxonomy" | "default";
                                    /** @enum {string} */
                                    source?: "project" | "guessed";
                                };
                                value?: number;
                                epoch?: number;
                            } | null;
                            /**
                             * @description Only for a `projectId` query: every run that reported the result `best` was judged on, best first
                             *     (lowest first where the direction is `lower`), each at the epoch it peaked. Runs that never
                             *     reported it are not listed. Absent for a `datasetId` query, where runs from different projects
                             *     were not measured the same way.
                             */
                            ranking?: {
                                training?: {
                                    _id?: string;
                                    name?: string;
                                    status?: string;
                                    /** Format: date-time */
                                    createdAt?: string;
                                };
                                value?: number;
                                epoch?: number;
                            }[];
                        };
                    };
                };
            };
            400: components["responses"]["Error"];
            403: components["responses"]["Error"];
            404: components["responses"]["Error"];
        };
    };
    getTrainingStats: {
        parameters: {
            query?: {
                status?: components["schemas"]["status"];
                datasetId?: components["schemas"]["datasetId"];
                projectId?: components["schemas"]["projectId"];
                tags?: components["schemas"]["tags"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: {
                            totalTrainings?: number;
                            /** @description How many of the runs are inference runs (kind inference). */
                            inferenceTrainings?: number;
                            totalHours?: number;
                            weekly?: {
                                /** Format: date-time */
                                week: string;
                                trainings: number;
                                hours: number;
                            }[];
                            totalTime?: number;
                            totalEpochs?: number;
                            avgEpochTime?: number;
                            totalCpuCost?: number;
                            totalGpuCost?: number;
                            totalCost?: number;
                            /** @description ISO currency code of the optional scalar costs */
                            currency?: string;
                            /** @description One subtotal per currency, sorted by currency code; empty if unpriced */
                            costTotalsByCurrency?: {
                                /** @example EUR */
                                currency: string;
                                totalCpuCost: number;
                                totalGpuCost: number;
                                totalCost: number;
                            }[];
                            costCoverage?: {
                                pricedTrainings: number;
                                unpricedTrainings: number;
                                /** @description Measured seconds with configured rates */
                                pricedTime: number;
                                /** @description Measured seconds without configured rates */
                                unpricedTime: number;
                            };
                            filters?: Record<string, unknown>;
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            default: components["responses"]["Error"];
        };
    };
    getTrainingTags: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Tag names */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: string[];
                    };
                };
            };
            403: components["responses"]["Forbidden"];
            default: components["responses"]["Error"];
        };
    };
    compareTrainings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CompareTrainingsBody"];
            };
        };
        responses: {
            /** @description Comparison results */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: Record<string, unknown>;
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            default: components["responses"]["Error"];
        };
    };
    getTrainingById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Training"];
                    };
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    updateTraining: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateTrainingBody"];
            };
        };
        responses: {
            /** @description Training updated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Training"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Error"];
        };
    };
    deleteTraining: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Training deleted successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Success"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getDeletedTrainings: {
        parameters: {
            query?: {
                page?: components["schemas"]["properties-page"];
                limit?: components["schemas"]["GetDeletedTrainingsQuery-properties-limit"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: {
                            trainings?: components["schemas"]["Training"][];
                            pagination?: {
                                page?: number;
                                limit?: number;
                                total?: number;
                                pages?: number;
                            };
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            default: components["responses"]["Error"];
        };
    };
    restoreTraining: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Training restored successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Training"];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getTrainingByUuid: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                uuid: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Training"];
                    };
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getTrainingWithEpochs: {
        parameters: {
            query?: {
                sortBy?: components["schemas"]["properties-sortBy"];
                order?: components["schemas"]["properties-order"];
                sample?: components["schemas"]["sample"];
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: {
                            epochs?: components["schemas"]["Epoch"][];
                            pagination?: components["schemas"]["PaginationMeta"];
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getConfigsByTraining: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: {
                            configs?: components["schemas"]["Configuration"][];
                            /** @enum {integer} */
                            total?: 0 | 1;
                        };
                    };
                };
            };
            /** @description The caller cannot access this training's project */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Training is missing or deleted */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Error"];
        };
    };
    createEpoch: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateEpochBody"];
            };
        };
        responses: {
            /** @description Epoch created successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Epoch"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    createEpochsBatch: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateEpochsBatchBody"];
            };
        };
        responses: {
            /** @description Epochs created successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Epoch"][];
                        existing?: string[];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    createEpochFromJson: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "training_uuid": "5f0c6a2e-1d4b-4c3a-9a53-2b7e1f0d8c11",
                 *       "epoch": 12,
                 *       "results": {
                 *         "train": {
                 *           "loss": 0.214
                 *         },
                 *         "val": {
                 *           "mean_iou": 0.447,
                 *           "car": {
                 *             "iou": 0.61
                 *           }
                 *         }
                 *       }
                 *     }
                 */
                "application/json": components["schemas"]["CreateEpochFromJsonBody"];
            };
        };
        responses: {
            /** @description Epoch uploaded successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Epoch"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getEpochById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Epoch"];
                    };
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    updateEpoch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateEpochBody"];
            };
        };
        responses: {
            /** @description Epoch updated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Epoch"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    deleteEpoch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Epoch deleted successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Success"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getEpochByUuid: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                uuid: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Epoch"];
                    };
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getEpochsByTraining: {
        parameters: {
            query?: {
                page?: components["schemas"]["page"];
                limit?: components["schemas"]["properties-limit"];
                sortBy?: components["schemas"]["properties-sortBy"];
                order?: components["schemas"]["properties-order"];
            };
            header?: never;
            path: {
                trainingId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        /** @description With `page` or `limit`, a page and its `pagination`; without, every epoch and their `total`. */
                        data?: {
                            epochs: components["schemas"]["Epoch"][];
                            pagination?: components["schemas"]["PaginationMeta"];
                            total?: number;
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getAllConfigs: {
        parameters: {
            query?: {
                page?: components["schemas"]["page"];
                limit?: components["schemas"]["properties-limit"];
                sortBy?: components["schemas"]["GetAllConfigsQuery-properties-sortBy"];
                order?: components["schemas"]["order"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Configuration"][];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            default: components["responses"]["Error"];
        };
    };
    createConfig: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateConfigBody"];
            };
        };
        responses: {
            /** @description Configuration created successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Configuration"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            default: components["responses"]["Error"];
        };
    };
    createConfigFromJson: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateConfigFromJsonBody"];
            };
        };
        responses: {
            /** @description Configuration uploaded successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Configuration"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            default: components["responses"]["Error"];
        };
    };
    getConfigById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Configuration"];
                    };
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getConfigByUuid: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                uuid: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Configuration"];
                    };
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    createVisualization: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateVisualizationBody"];
            };
        };
        responses: {
            /** @description Visualization created successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Visualization"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            default: components["responses"]["Error"];
        };
    };
    getVisualizationUploadUrl: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GetVisualizationUploadUrlBody"];
            };
        };
        responses: {
            /** @description Upload URL generated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: {
                            uploadUrl?: string;
                            visualization_uuid?: string;
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            default: components["responses"]["Error"];
        };
    };
    getVisualizationTypes: {
        parameters: {
            query?: {
                training_uuid?: components["schemas"]["training_uuid"];
                epoch_uuid?: components["schemas"]["epoch_uuid"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: {
                            /**
                             * @example [
                             *       "overlay",
                             *       "ground_truth"
                             *     ]
                             */
                            types: string[];
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            default: components["responses"]["Error"];
        };
    };
    getVisualizationByUuid: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                visualization_uuid: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Visualization"];
                    };
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    deleteVisualization: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                visualization_uuid: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Visualization deleted successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Success"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getVisualizationsByEpoch: {
        parameters: {
            query?: {
                type?: components["schemas"]["type"];
            };
            header?: never;
            path: {
                epoch_uuid: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: {
                            visualizations?: components["schemas"]["Visualization"][];
                            total?: number;
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getVisualizationsByTraining: {
        parameters: {
            query?: {
                type?: components["schemas"]["type"];
                limit?: components["schemas"]["GetVisualizationsByTrainingQuery-properties-limit"];
                page?: components["schemas"]["properties-page"];
                projectId?: components["schemas"]["projectId"];
                includeUrls?: components["schemas"]["includeUrls"];
                perTraining?: components["schemas"]["perTraining"];
                /** @description Only this epoch's visualizations. */
                epoch?: components["schemas"]["epoch"];
                /** @description Only visualizations whose file name contains this text, ignoring case. */
                search?: components["schemas"]["properties-search"];
            };
            header?: never;
            path: {
                training_uuid: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: {
                            visualizations: components["schemas"]["Visualization"][];
                            total: number;
                            pagination: components["schemas"]["PaginationMeta"];
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getVisualizationsAcrossTrainings: {
        parameters: {
            query?: {
                type?: components["schemas"]["type"];
                limit?: components["schemas"]["GetVisualizationsByTrainingQuery-properties-limit"];
                page?: components["schemas"]["properties-page"];
                projectId?: components["schemas"]["projectId"];
                includeUrls?: components["schemas"]["includeUrls"];
                perTraining?: components["schemas"]["perTraining"];
                /** @description Applies to one training's listing only; ignored here. */
                epoch?: components["schemas"]["epoch"];
                /** @description Only visualizations whose file name contains this text, ignoring case. */
                search?: components["schemas"]["properties-search"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Visualizations grouped by training */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: {
                            trainings?: {
                                /** @description The id a training is opened by. */
                                training_id?: string;
                                training_uuid?: string;
                                training_name?: string;
                                /** @description How many of the run's visualizations match `type`, before `perTraining` cuts the list. */
                                visualization_count?: number;
                                /** @description The run's visualizations by type, whatever `type` is, so the types there are can be offered. */
                                type_counts?: {
                                    [key: string]: number;
                                };
                                visualizations?: components["schemas"]["Visualization"][];
                            }[];
                            total?: number;
                            /** @description With `perTraining`, which page of the project's runs this is, `limit` runs a page, newest first. */
                            pagination?: components["schemas"]["Pagination"];
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            default: components["responses"]["Error"];
        };
    };
    getVisualizationSummary: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description One entry per training that has visualizations, newest first */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: {
                            trainings?: {
                                _id: string;
                                uuid: string;
                                name: string;
                                total: number;
                                types: {
                                    type: string;
                                    count: number;
                                    epochs: number[];
                                }[];
                            }[];
                        };
                    };
                };
            };
            403: components["responses"]["Forbidden"];
            default: components["responses"]["Error"];
        };
    };
    getBenchmarks: {
        parameters: {
            query?: {
                page?: components["schemas"]["page"];
                limit?: components["schemas"]["properties-limit"];
                training_uuid?: components["schemas"]["training_uuid"];
                projectId?: components["schemas"]["projectId"];
                sortBy?: components["schemas"]["GetBenchmarksQuery-properties-sortBy"];
                order?: components["schemas"]["order"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: {
                            benchmarks?: components["schemas"]["Benchmark"][];
                            pagination?: components["schemas"]["PaginationMeta"];
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            default: components["responses"]["Error"];
        };
    };
    createBenchmark: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateBenchmarkBody"];
            };
        };
        responses: {
            /** @description Benchmark created successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Benchmark"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    uploadBenchmark: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateBenchmarkBody"];
            };
        };
        responses: {
            /** @description Benchmark uploaded successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Benchmark"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getBenchmarkStats: {
        parameters: {
            query?: {
                training_uuid?: components["schemas"]["training_uuid"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: Record<string, unknown>;
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            default: components["responses"]["Error"];
        };
    };
    getBenchmarkById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Benchmark"];
                    };
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    updateBenchmark: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateBenchmarkBody"];
            };
        };
        responses: {
            /** @description Benchmark updated */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        message?: string;
                        data?: components["schemas"]["Benchmark"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    deleteBenchmark: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Benchmark deleted */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Success"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getComparisons: {
        parameters: {
            query?: {
                page?: components["schemas"]["page"];
                limit?: components["schemas"]["properties-limit"];
                search?: components["schemas"]["search"];
                type?: components["schemas"]["properties-type"];
                projectId?: components["schemas"]["projectId"];
                sortBy?: components["schemas"]["GetComparisonsQuery-properties-sortBy"];
                order?: components["schemas"]["order"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: {
                            comparisons?: components["schemas"]["Comparison"][];
                            pagination?: components["schemas"]["PaginationMeta"];
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            default: components["responses"]["Error"];
        };
    };
    createComparison: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateComparisonBody"];
            };
        };
        responses: {
            /** @description Comparison created successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Comparison"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            default: components["responses"]["Error"];
        };
    };
    getComparisonStats: {
        parameters: {
            query?: {
                type?: components["schemas"]["properties-type"];
                projectId?: components["schemas"]["projectId"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: Record<string, unknown>;
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            default: components["responses"]["Error"];
        };
    };
    getComparisonById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Comparison"];
                    };
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    updateComparison: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateComparisonBody"];
            };
        };
        responses: {
            /** @description Comparison updated */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        message?: string;
                        data?: components["schemas"]["Comparison"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    deleteComparison: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Comparison deleted */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Success"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getComparisonByUuid: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                uuid: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Comparison"];
                    };
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getProjects: {
        parameters: {
            query?: {
                search?: components["schemas"]["search"];
                /** @description `contribute` keeps only projects you can write to (yours, and those your groups edit), leaving out other people's public projects. */
                access?: components["schemas"]["access"];
                /** @description `me`, or a group id: only the projects that owner has. */
                owner?: components["schemas"]["owner"];
                /** @description A person's id: only the projects that person owns, of those you may read. What a public profile lists. */
                user?: components["schemas"]["user"];
                sortBy?: components["schemas"]["GetProjectsQuery-properties-sortBy"];
                sortOrder?: components["schemas"]["sortOrder"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Project"][];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            default: components["responses"]["Error"];
        };
    };
    createProject: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateProjectBody"];
            };
        };
        responses: {
            /** @description Project created successfully */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Project"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            default: components["responses"]["Error"];
        };
    };
    getProjectByIdOrSlug: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Project id or slug */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Project"];
                    };
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    updateProject: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateProjectBody"];
            };
        };
        responses: {
            /** @description Project updated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Project"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    deleteProject: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Project moved to the trash */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Success"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    listTrashedProjects: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Project"][];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            default: components["responses"]["Error"];
        };
    };
    restoreProject: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Project restored */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Project"];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    deleteProjectForever: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Project deleted */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Success"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    transferProject: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TransferProjectBody"];
            };
        };
        responses: {
            /** @description Project transferred */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: components["schemas"]["Project"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getProjectDashboardStats: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example true */
                        success?: boolean;
                        data?: Record<string, unknown>;
                    };
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    heartbeatTraining: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Heartbeat received */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data?: {
                            /** Format: date-time */
                            lastSeenAt: string;
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            default: components["responses"]["Error"];
        };
    };
    addTrainingModel: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ModelLink"];
            };
        };
        responses: {
            /** @description Already linked; nothing changed */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ModelList"];
                };
            };
            /** @description Linked */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ModelList"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Error"];
        };
    };
    createTrainingModelUpload: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ModelUploadBody"];
            };
        };
        responses: {
            /** @description Reserved */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: {
                            /** Format: uri */
                            uploadUrl: string;
                            fileId: string;
                            maxBytes: number;
                            expiresInMinutes: number;
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    downloadTrainingModel: {
        parameters: {
            query?: never;
            header?: {
                Range?: string;
                /** @description The `ETag` or `Last-Modified` of the response being resumed */
                "If-Range"?: string;
            };
            path: {
                id: string;
                /** @description The `_id` of the link, from the training's `models`. */
                modelId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The file */
            200: {
                headers: {
                    "Content-Disposition"?: string;
                    "Content-Length"?: number;
                    /** @description When the file was verified */
                    "Last-Modified"?: string;
                    /** @description Names this version of the file */
                    ETag?: string;
                    "Accept-Ranges"?: "bytes";
                    /** @description The file's SHA-256 (RFC 9530) */
                    "Repr-Digest"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/octet-stream": string;
                };
            };
            /** @description The requested range of the file */
            206: {
                headers: {
                    "Content-Range"?: string;
                    "Content-Length"?: number;
                    "Repr-Digest"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/octet-stream": string;
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            /** @description The range starts past the end of the file; `Content-Range` gives its size */
            416: {
                headers: {
                    "Content-Range"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            default: components["responses"]["Error"];
        };
    };
    getModelOutputs: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                /** @description The `_id` of the link, from the training's `models`. */
                modelId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The model's outputs, scores and provenance */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: {
                            run: {
                                id?: string;
                                uuid?: string;
                                name?: string;
                                status?: string;
                                project?: {
                                    id?: string;
                                    name?: string;
                                    slug?: string;
                                };
                                epoch?: number;
                                epochUuid?: string;
                            };
                            /** @description The stored model, with its licence resolved to a name and link. */
                            model: {
                                id?: string;
                                /** @enum {string} */
                                format?: "pth" | "onnx";
                                filename?: string;
                                size?: number;
                                sha256?: string;
                                epoch?: number;
                                license?: Record<string, unknown>;
                                credit?: string;
                                modelInfo?: Record<string, unknown>;
                                parity?: Record<string, unknown>;
                                sourceSha256?: string;
                                /** @description Where the weights are downloaded from. */
                                file?: string;
                            };
                            /** @description The other stored formats of the same checkpoint that are served. */
                            sameCheckpoint: {
                                id?: string;
                                format?: string;
                                size?: number;
                                sha256?: string;
                                file?: string;
                            }[];
                            trainedOn?: Record<string, unknown>;
                            checkpoint: {
                                epoch?: number;
                                /** @description The digest of the weights. */
                                sha256?: string;
                            };
                            predictedOn: {
                                dataset?: Record<string, unknown> | null;
                                frames?: string[];
                            }[];
                            outputGeometry?: Record<string, unknown>;
                            confidence?: Record<string, unknown>;
                            /** @description How to read each kind of output. */
                            folders: {
                                [key: string]: string;
                            };
                            /** @description How many outputs of each kind the epoch has. */
                            totals: {
                                [key: string]: number;
                            };
                            metrics: {
                                epoch?: number;
                                results?: Record<string, unknown>;
                                evaluations?: {
                                    id?: string;
                                    suite?: {
                                        slug?: string;
                                        version?: number;
                                    };
                                    /** Format: date-time */
                                    executedAt?: string;
                                    sampleCounts?: Record<string, unknown>;
                                    results?: Record<string, unknown>;
                                }[];
                            };
                            files: {
                                visualizationUuid: string;
                                /** @enum {string} */
                                folder: "mask" | "segment" | "confidence";
                                frame: string;
                                filename: string;
                                size?: number;
                                geometry?: {
                                    width?: number;
                                    height?: number;
                                };
                                /** @enum {string} */
                                confidenceEncoding?: "uint8" | "uint16" | "unknown";
                            }[];
                            truncated: boolean;
                        };
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Error"];
        };
    };
    removeTrainingModel: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                /** @description The `_id` of the link, from the training's `models`. */
                modelId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Unlinked; the remaining models */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ModelList"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    setTrainingModelDemo: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                /** @description The `_id` of the link, from the training's `models`. */
                modelId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ModelDemoBody"];
            };
        };
        responses: {
            /** @description The training's models */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ModelList"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getModels: {
        parameters: {
            query?: {
                /** @description A project id or slug. */
                projectId?: components["schemas"]["properties-projectId"];
                /** @description A Visin dataset id the run was trained on. */
                datasetId?: components["schemas"]["properties-datasetId"];
                /** @description Matches a run name or a model repo, ignoring case. */
                search?: components["schemas"]["ListModelsQuery-properties-search"];
                /** @description Rank by this result, e.g. `val.mean_iou`. Adds `best` (the run's peak) and, for a link that names its epoch, `checkpoint` (that epoch's value) to each row. */
                metric?: components["schemas"]["metric"];
                /** @description Whether larger is better for `metric`. Use `min` for a loss or a latency. */
                direction?: components["schemas"]["properties-direction"];
                /** @description `addedAt` (default) or `best`, which needs `metric`. Ranks by `checkpoint` for a link that names its epoch, else by `best`. A link with no score is listed last. */
                sortBy?: components["schemas"]["ListModelsQuery-properties-sortBy"];
                order?: components["schemas"]["order"];
                page?: components["schemas"]["properties-page"];
                limit?: components["schemas"]["ListModelsQuery-properties-limit"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description One page of linked models */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: {
                            /** @description Numeric result paths discovered from the latest epochs of up to 20 visible model runs. Custom paths may also be entered. */
                            metrics?: string[];
                            models: {
                                model: components["schemas"]["ModelReference"];
                                training: {
                                    _id?: string;
                                    uuid?: string;
                                    name?: string;
                                    status?: string;
                                    projectId?: string;
                                    datasetId?: string;
                                    dataset?: Record<string, unknown>;
                                    /** Format: date-time */
                                    createdAt?: string;
                                };
                                project?: {
                                    _id?: string;
                                    name?: string;
                                    slug?: string;
                                    /**
                                     * @description A short-lived signed address of the project's picture, for a card: the cover its managers
                                     *     chose, else its dataset's cover as the caller may see it. Absent when there is neither.
                                     */
                                    coverUrl?: string;
                                };
                                /** @description Present when `metric` was given and the run reported it. */
                                best?: {
                                    metric: string;
                                    /** @enum {string} */
                                    direction: "max" | "min";
                                    value: number;
                                    epoch: number;
                                };
                                /**
                                 * @description Present when `metric` was given, the link names its epoch (`model.epoch`) and that epoch
                                 *     reported the result. The value is that epoch's, not the run's peak.
                                 */
                                checkpoint?: {
                                    metric: string;
                                    /** @enum {string} */
                                    direction: "max" | "min";
                                    value: number;
                                    epoch: number;
                                };
                                /**
                                 * @description What this checkpoint scored on suites: its latest eligible evaluation on each suite
                                 *     version, as the suite's headline figure. The checkpoint is matched by its canonical key
                                 *     (`hf:<repo>@<revision>:<path>`), never by model name or epoch, so a Hub link and a
                                 *     local weights digest are different checkpoints. Only evaluations in projects the
                                 *     caller may read count, and a credential limited to one project sees only that
                                 *     project's. Absent when there are none.
                                 */
                                evaluations?: {
                                    evaluationId: string;
                                    suite: {
                                        slug?: string;
                                        version?: number;
                                        name?: string;
                                    };
                                    headline: {
                                        key?: string;
                                        value?: number;
                                        unit?: string;
                                    };
                                    /** @enum {string} */
                                    evidence: "observed" | "reported" | "attested" | "none";
                                    /** Format: date-time */
                                    receivedAt: string;
                                }[];
                            }[];
                            pagination: components["schemas"]["PaginationMeta"];
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getRecordedLeaderboard: {
        parameters: {
            query?: {
                page?: components["schemas"]["properties-page"];
                limit?: components["schemas"]["RecordedLeaderboardQuery-properties-limit"];
                verification?: components["schemas"]["verification"];
                metric?: components["schemas"]["properties-metric"];
                direction?: components["schemas"]["direction"];
                projectId?: components["schemas"]["RecordedLeaderboardQuery-properties-projectId"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Recorded scores ranked and paginated after verification filtering */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        data?: {
                            metric?: string;
                            metrics: string[];
                            /** @enum {string} */
                            direction: "max" | "min";
                            /** @enum {string} */
                            verification: "all" | "verified" | "unverified";
                            entries: {
                                rank: number;
                                evaluationId: string;
                                checkpoint?: components["schemas"]["Checkpoint"];
                                project: {
                                    id?: string;
                                    name?: string;
                                    slug?: string;
                                };
                                run?: {
                                    id?: string;
                                    name?: string;
                                };
                                dataset?: string;
                                epoch?: number;
                                value: number;
                                verified: boolean;
                                /** Format: date-time */
                                receivedAt: string;
                            }[];
                            pagination: {
                                page?: number;
                                limit?: number;
                                total?: number;
                                pages?: number;
                            };
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            default: components["responses"]["Error"];
        };
    };
    verifyEvaluation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["VerifyEvaluationBody"];
            };
        };
        responses: {
            /** @description Current verification state */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        data?: {
                            verified: boolean;
                            /** Format: date-time */
                            verifiedAt?: string;
                            verifiedBy?: string;
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getEvaluations: {
        parameters: {
            query?: {
                page?: components["schemas"]["page"];
                limit?: components["schemas"]["properties-limit"];
                /** @description A project id or slug. */
                projectId?: components["schemas"]["ListEvaluationsQuery-properties-projectId"];
                /** @description Only evaluations on this suite version, as `slug@version`. */
                suite?: components["schemas"]["suite"];
                checkpointKey?: components["schemas"]["checkpointKey"];
                /** @description Only evaluations in this validation state. */
                state?: components["schemas"]["state"];
                status?: components["schemas"]["properties-status"];
                /** @description Only what came from this run, by its id. */
                trainingId?: components["schemas"]["trainingId"];
                /** @description Only what came from the run with this uuid. A run that is gone or not visible has nothing to list. */
                trainingUuid?: components["schemas"]["trainingUuid"];
                /** @description Only what was recorded at this epoch number. */
                epoch?: components["schemas"]["epoch"];
                /** @description Only what came from any of these epochs, as comma separated epoch uuids. */
                epochUuids?: components["schemas"]["epochUuids"];
                /** @description Newest first by default; `executedAt` is when the writer says it ran, `epoch` the epoch it came from. */
                sortBy?: components["schemas"]["ListEvaluationsQuery-properties-sortBy"];
                order?: components["schemas"]["order"];
                /** @description `results` carries each evaluation's results, which a list leaves out. Use it with a small page. */
                include?: components["schemas"]["include"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description One page of evaluations */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: {
                            evaluations: components["schemas"]["Evaluation"][];
                            pagination: components["schemas"]["PaginationMeta"];
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            default: components["responses"]["Error"];
        };
    };
    createEvaluation: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EvaluationBody"];
            };
        };
        responses: {
            /** @description This result was already recorded under this uuid */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        message?: string;
                        data?: components["schemas"]["Evaluation"];
                    };
                };
            };
            /** @description Recorded */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        message?: string;
                        data?: components["schemas"]["Evaluation"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Error"];
        };
    };
    promoteEvaluation: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PromoteEvaluationBody"];
            };
        };
        responses: {
            /** @description This evaluation was already promoted onto this suite */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        message?: string;
                        data?: components["schemas"]["Evaluation"];
                    };
                };
            };
            /** @description Promoted */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        message?: string;
                        data?: components["schemas"]["Evaluation"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Error"];
        };
    };
    publishEvaluation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The evaluation, with `publishedAt` set */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        data?: components["schemas"]["Evaluation"];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Error"];
        };
    };
    withdrawEvaluation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The evaluation, without `publishedAt` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        data?: components["schemas"]["Evaluation"];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    approveEvaluation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Approved */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        data?: {
                            /** @constant */
                            approved?: true;
                        };
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Error"];
        };
    };
    hideEvaluation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["HideEvaluationBody"];
            };
        };
        responses: {
            /** @description Hidden (also when it already was) */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        data?: {
                            /** @constant */
                            hidden?: true;
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Error"];
        };
    };
    unhideEvaluation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Shown again */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        data?: {
                            /** @constant */
                            hidden?: false;
                        };
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    listMyPapers: {
        parameters: {
            query?: {
                scope?: components["schemas"]["scope"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Your papers */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["PaperCard"][];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            default: components["responses"]["Error"];
        };
    };
    createPaper: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePaperBody"];
            };
        };
        responses: {
            /** @description The paper */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["Paper"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            default: components["responses"]["Error"];
        };
    };
    listAuthorshipRequests: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Public papers that link an author name to your account, which you have not confirmed */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["PaperCard"][];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            default: components["responses"]["Error"];
        };
    };
    getPaper: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The paper */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["Paper"];
                    };
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    updatePaper: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdatePaperBody"];
            };
        };
        responses: {
            /** @description The paper */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["Paper"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    trashPaper: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Moved to the trash */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        message?: string;
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getPaperDocument: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The state of the PDF */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["PaperDocumentState"];
                    };
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    refreshPaperDocument: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The PDF is being read again */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["PaperDocumentState"];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getPaperPdf: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The PDF */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/pdf": string;
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    uploadPaperPdf: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/pdf": string;
            };
        };
        responses: {
            /** @description The PDF is stored and searchable */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["PaperDocumentState"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            413: components["responses"]["Error"];
            default: components["responses"]["Error"];
        };
    };
    deletePaperPdf: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The uploaded PDF is removed */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        message: string;
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    listPapersForAssistant: {
        parameters: {
            query?: {
                search?: components["schemas"]["PaperListQuery-properties-search"];
                limit?: components["schemas"]["PaperListQuery-properties-limit"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The papers, as a list shows them */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: {
                            papers: components["schemas"]["PaperCard"][];
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            default: components["responses"]["Error"];
        };
    };
    getPaperForAssistant: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The paper and the state of its text */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: {
                            paper: components["schemas"]["Paper"];
                            document: components["schemas"]["PaperDocumentState"];
                        };
                    };
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    searchPaperText: {
        parameters: {
            query: {
                q: components["schemas"]["q"];
                limit?: components["schemas"]["PaperSearchQuery-properties-limit"];
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The matching pages */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: {
                            query: string;
                            pageCount: number;
                            hits: {
                                /** @description Counted from 1, as a reader counts */
                                page: number;
                                score: number;
                                snippets: string[];
                            }[];
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    readPaperPages: {
        parameters: {
            query: {
                from: components["schemas"]["from"];
                to?: components["schemas"]["to"];
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The pages */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: {
                            pageCount: number;
                            /** @description The page to continue from */
                            next?: number;
                            pages: {
                                page: number;
                                text: string;
                                cut?: boolean;
                            }[];
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    restorePaper: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The paper */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["Paper"];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    answerAuthorship: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AuthorshipBody"];
            };
        };
        responses: {
            /** @description Your answer was recorded */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: {
                            id: string;
                            linked: boolean;
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getPublicPapers: {
        parameters: {
            query?: {
                /** @description Words in the title, abstract, authors, tags or venue; or an arXiv id or a DOI, in any spelling. */
                search?: components["schemas"]["PublicPapersQuery-properties-search"];
                /** @description A person's id. Only papers that person has confirmed they wrote. */
                user?: components["schemas"]["user"];
                /** @description A project's id. Only papers citing a result in it. */
                project?: components["schemas"]["properties-project"];
                /** @description `created` (default): newest added first. `year`: newest publication year first. */
                sort?: components["schemas"]["sort"];
                page?: components["schemas"]["properties-page"];
                /** @description Papers per page (default 12, at most 50). */
                limit?: components["schemas"]["PublicPapersQuery-properties-limit"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description One page of public papers */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: {
                            papers: components["schemas"]["PaperCard"][];
                            pagination: components["schemas"]["Pagination"];
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            429: components["responses"]["Error"];
            default: components["responses"]["Error"];
        };
    };
    getPaperSharePage: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The preview page */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/html": string;
                };
            };
            404: components["responses"]["NotFound"];
            429: components["responses"]["Error"];
            default: components["responses"]["Error"];
        };
    };
    getProjectSharePage: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The project's slug or id. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The preview page */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/html": string;
                };
            };
            404: components["responses"]["NotFound"];
            429: components["responses"]["Error"];
            default: components["responses"]["Error"];
        };
    };
    getLeaderboardSharePage: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: components["schemas"]["slug"];
                version: components["schemas"]["version"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Open Graph HTML redirecting to the shell leaderboard page */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/html": string;
                };
            };
            400: components["responses"]["Error"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["Error"];
            default: components["responses"]["Error"];
        };
    };
    getPublicSitemap: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The sitemap */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/xml": string;
                };
            };
            404: components["responses"]["NotFound"];
            429: components["responses"]["Error"];
            default: components["responses"]["Error"];
        };
    };
    getPublicProjects: {
        parameters: {
            query?: {
                /** @description Words in the name or description. */
                search?: components["schemas"]["PublicProjectsQuery-properties-search"];
                /** @description `updated` (default): the most recent activity first (a run or epoch, a finding, a result, a change of settings). `created`: newest first. */
                sort?: components["schemas"]["properties-sort"];
                page?: components["schemas"]["properties-page"];
                /** @description Projects per page (default 12, at most 50). */
                limit?: components["schemas"]["PublicProjectsQuery-properties-limit"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description One page of public projects */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: {
                            projects: components["schemas"]["PublicProjectCard"][];
                            pagination: components["schemas"]["Pagination"];
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            429: components["responses"]["Error"];
            default: components["responses"]["Error"];
        };
    };
    getPublicProjectDetail: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Public data */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": components["responses"]["Error"];
            default: components["responses"]["Error"];
        };
    };
    getPublicPaperDetail: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Public data */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": components["responses"]["Error"];
            default: components["responses"]["Error"];
        };
    };
    getPublicTrainings: {
        parameters: {
            query?: {
                page?: components["schemas"]["page"];
                limit?: components["schemas"]["properties-limit"];
                search?: components["schemas"]["search"];
                status?: components["schemas"]["status"];
                datasetId?: components["schemas"]["datasetId"];
                dataset?: components["schemas"]["dataset"];
                projectId?: components["schemas"]["projectId"];
                access?: components["schemas"]["access"];
                tags?: components["schemas"]["tags"];
                excludeTags?: components["schemas"]["excludeTags"];
                ids?: components["schemas"]["properties-ids"];
                sortBy?: components["schemas"]["sortBy"];
                order?: components["schemas"]["order"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Public data */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": components["responses"]["Error"];
            default: components["responses"]["Error"];
        };
    };
    getPublicTrainingSummary: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Public data */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": components["responses"]["Error"];
            default: components["responses"]["Error"];
        };
    };
    getPublicTrainingVisualizations: {
        parameters: {
            query?: {
                type?: components["schemas"]["type"];
                limit?: components["schemas"]["GetVisualizationsByTrainingQuery-properties-limit"];
                page?: components["schemas"]["properties-page"];
                projectId?: components["schemas"]["projectId"];
                includeUrls?: components["schemas"]["includeUrls"];
                perTraining?: components["schemas"]["perTraining"];
                epoch?: components["schemas"]["epoch"];
                search?: components["schemas"]["properties-search"];
            };
            header?: never;
            path: {
                training_uuid: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Public data */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": components["responses"]["Error"];
            default: components["responses"]["Error"];
        };
    };
    getPublicFindings: {
        parameters: {
            query?: {
                /** @description Findings to return (default 5, at most 20). */
                limit?: components["schemas"]["PublicFindingsQuery-properties-limit"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The findings */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: {
                            id: string;
                            title: string;
                            /** @enum {string} */
                            authorKind: "person" | "assistant";
                            authorLabel: string;
                            /** Format: date-time */
                            createdAt: string;
                            project: components["schemas"]["ActivityProject"];
                            trainingId?: string;
                        }[];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            429: components["responses"]["Error"];
            default: components["responses"]["Error"];
        };
    };
    getPublicActivity: {
        parameters: {
            query?: {
                /** @description A person's account id. Give this or `owner`, not both. */
                user?: components["schemas"]["user"];
                /** @description A group's id: everything in the public projects that group owns. Give this or `user`, not both. */
                owner?: components["schemas"]["properties-owner"];
                /** @description Lines to return (default 30, at most 100). */
                limit?: components["schemas"]["ActivityQuery-properties-limit"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The activity, newest first */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["ActivityItem"][];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            429: components["responses"]["Error"];
            default: components["responses"]["Error"];
        };
    };
    getPublicLeaderboards: {
        parameters: {
            query?: {
                /** @description Page of selected ranked summaries (default 1). */
                page?: components["schemas"]["properties-page"];
                /** @description Summaries per page (default and maximum 100). */
                limit?: components["schemas"]["LeaderboardPageQuery-properties-limit"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The leaderboards */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        data?: {
                            pagination?: components["schemas"]["Pagination"];
                            leaderboards?: (components["schemas"]["PublicSuite"] & {
                                /** @description How many checkpoints are ranked. */
                                checkpoints?: number;
                                /** Format: date-time */
                                lastPublishedAt?: string;
                            })[];
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            429: components["responses"]["Error"];
            default: components["responses"]["Error"];
        };
    };
    getPublicLeaderboard: {
        parameters: {
            query?: {
                /** @description Page of selected ranked summaries (default 1). */
                page?: components["schemas"]["properties-page"];
                /** @description Summaries per page (default and maximum 100). */
                limit?: components["schemas"]["LeaderboardQuery-properties-limit"];
                /**
                 * @description `observed` ranks only the results whose evaluator reported what it observed. The pool, its counts and the
                 *     ranks are then those of the observed results alone; promoted results are left out.
                 */
                evidence?: components["schemas"]["evidence"];
            };
            header?: never;
            path: {
                slug: components["schemas"]["slug"];
                /** @description A version number. `latest` is not accepted, so a link keeps meaning one protocol. */
                version: components["schemas"]["version"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The ranking */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        data?: components["schemas"]["PublicLeaderboard"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["Error"];
            default: components["responses"]["Error"];
        };
    };
    getPublicEvaluation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The published evidence */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        data?: components["schemas"]["PublicEvaluation"];
                    };
                };
            };
            404: components["responses"]["NotFound"];
            429: components["responses"]["Error"];
            default: components["responses"]["Error"];
        };
    };
    getPublicBadge: {
        parameters: {
            query: {
                /** @description The project whose published row the badge shows, by slug or id. */
                project: components["schemas"]["PublicBadgeQuery-properties-project"];
            };
            header?: never;
            path: {
                slug: components["schemas"]["slug"];
                version: components["schemas"]["version"];
                /** @description The checkpoint's canonical key, URL-encoded. */
                checkpointKey: components["schemas"]["checkpointKey"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The badge */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "image/svg+xml": string;
                };
            };
            400: components["responses"]["BadRequest"];
            404: components["responses"]["NotFound"];
            429: components["responses"]["Error"];
            default: components["responses"]["Error"];
        };
    };
    checkEvaluation: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EvaluationBody"];
            };
        };
        responses: {
            /** @description The verdict */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        data?: {
                            validation: components["schemas"]["ValidationReport"];
                            checkpointKey?: string;
                            suite?: {
                                slug?: string;
                                version?: number;
                                digest?: string;
                            };
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getEvaluationByUuid: {
        parameters: {
            query: {
                /** @description A project id or slug. */
                projectId: components["schemas"]["EvaluationUuidQuery-properties-projectId"];
            };
            header?: never;
            path: {
                uuid: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The evaluation, with its results and provenance */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        data?: components["schemas"]["Evaluation"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    listJudgeDisagreements: {
        parameters: {
            query?: {
                field?: components["schemas"]["field"];
                class?: components["schemas"]["class"];
                size?: components["schemas"]["size"];
                role?: components["schemas"]["role"];
                a?: components["schemas"]["a"];
                b?: components["schemas"]["b"];
                reference?: components["schemas"]["reference"];
                page?: components["schemas"]["properties-page"];
                limit?: components["schemas"]["JudgeDisagreementsQuery-properties-limit"];
            };
            header?: never;
            path: {
                id: string;
                otherId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A page of disagreements */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": components["responses"]["Error"];
        };
    };
    compareJudgePair: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                otherId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Cached comparison of the two evaluations */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": components["responses"]["Error"];
        };
    };
    getReferenceEvaluation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The reference evaluation */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": components["responses"]["Error"];
        };
    };
    getEvaluation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The evaluation, with its results and provenance */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        data?: components["schemas"]["Evaluation"];
                    };
                };
            };
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    trashEvaluation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The trashed evaluation */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        data?: components["schemas"]["Evaluation"];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    restoreEvaluation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The restored evaluation */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        data?: components["schemas"]["Evaluation"];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getSuites: {
        parameters: {
            query?: {
                page?: components["schemas"]["page"];
                limit?: components["schemas"]["properties-limit"];
                /** @description Only the versions of this suite. */
                slug?: components["schemas"]["properties-slug"];
                /** @description Words to find in a suite's name, slug, description or task. A substring, case-insensitive. */
                search?: components["schemas"]["properties-search"];
                /** @description A project id or slug. */
                projectId?: components["schemas"]["properties-projectId"];
                includeArchived?: components["schemas"]["includeArchived"];
                /** @description Version order within a name. */
                order?: components["schemas"]["order"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description One page of suites */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: {
                            suites: components["schemas"]["Suite"][];
                            pagination: components["schemas"]["PaginationMeta"];
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            default: components["responses"]["Error"];
        };
    };
    createSuite: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateSuiteBody"];
            };
        };
        responses: {
            /** @description This protocol was already published under this version */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        message?: string;
                        data?: components["schemas"]["Suite"];
                    };
                };
            };
            /** @description Published */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        message?: string;
                        data?: components["schemas"]["Suite"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Error"];
        };
    };
    checkSuite: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CheckSuiteBody"];
            };
        };
        responses: {
            /** @description The digest */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        data?: {
                            /** @description SHA-256 of the normalized protocol. */
                            digest: string;
                            /** @description The protocol with defaults filled in. */
                            protocol: {
                                [key: string]: unknown;
                            };
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            default: components["responses"]["Error"];
        };
    };
    getSuiteSubmissions: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: components["schemas"]["SuiteUpdateParams-properties-slug"];
                version: components["schemas"]["version"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The two lists */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        data?: {
                            suite?: {
                                slug?: string;
                                version?: number;
                                /** @enum {string} */
                                submissions?: "open" | "members" | "approval";
                            };
                            pending?: components["schemas"]["Submission"][];
                            hidden?: components["schemas"]["Submission"][];
                        };
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getSuite: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: components["schemas"]["SuiteParams-properties-slug"];
                /** @description A version number, or `latest` for the highest one that is not archived. */
                version: components["schemas"]["properties-version"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The suite */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        data?: components["schemas"]["Suite"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    updateSuite: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: components["schemas"]["SuiteUpdateParams-properties-slug"];
                version: components["schemas"]["version"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateSuiteBody"];
            };
        };
        responses: {
            /** @description The updated suite */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        data?: components["schemas"]["Suite"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getSuiteLeaderboard: {
        parameters: {
            query?: {
                /** @description Page of selected ranked summaries (default 1). */
                page?: components["schemas"]["properties-page"];
                /** @description Summaries per page (default and maximum 100). */
                limit?: components["schemas"]["SuiteLeaderboardQuery-properties-limit"];
                /**
                 * @description `observed` ranks only the results whose evaluator reported what it observed. The pool, its counts and the
                 *     ranks are then those of the observed results alone; promoted results are left out.
                 */
                evidence?: components["schemas"]["evidence"];
                /** @description Independent page of unranked checkpoints (default 1). */
                unrankedPage?: components["schemas"]["unrankedPage"];
            };
            header?: never;
            path: {
                slug: components["schemas"]["SuiteParams-properties-slug"];
                /** @description A version number, or `latest` for the highest one that is not archived. */
                version: components["schemas"]["properties-version"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The ranking */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success?: true;
                        data?: components["schemas"]["Leaderboard"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getModelCard: {
        parameters: {
            query?: {
                /** @description The Hub repo the card will sit in; names the card. */
                repo?: components["schemas"]["repo"];
                /** @description The epoch the checkpoint came from. The latest reported epoch when absent. */
                epoch?: components["schemas"]["epoch"];
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The card, as Markdown with YAML front matter */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: {
                            readme: string;
                        };
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getTrainingSummary: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The summary */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: {
                            training: {
                                _id?: string;
                                uuid?: string;
                                name?: string;
                                status?: string;
                                projectId?: string;
                                datasetId?: string;
                                dataset?: Record<string, unknown>;
                                configId?: string;
                                tags?: string[];
                                /** Format: date-time */
                                startTime?: string;
                                /** Format: date-time */
                                endTime?: string;
                                /** Format: date-time */
                                lastSeenAt?: string;
                                /** Format: date-time */
                                createdAt?: string;
                            };
                            epochCount: number;
                            lastEpoch: number | null;
                            metrics: {
                                path: string;
                                /** @enum {string} */
                                direction: "higher" | "lower";
                                /** @enum {string} */
                                directionFrom: "taxonomy" | "default";
                                best: {
                                    value?: number;
                                    epoch?: number;
                                };
                                last: {
                                    value?: number;
                                    epoch?: number;
                                };
                            }[];
                            models: components["schemas"]["ModelReference"][];
                            provenance?: components["schemas"]["Provenance"];
                        };
                    };
                };
            };
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
    getDiscovery: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The deployment and the caller's credential */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: {
                            /** Format: uri */
                            datasetApiUrl?: string;
                            /** Format: uri */
                            appUrl?: string;
                            credential: {
                                /** @enum {string} */
                                kind: "anonymous" | "session" | "api-key" | "pipeline-key";
                                scopes?: string[];
                                label?: string;
                                project?: {
                                    id?: string;
                                    name?: string;
                                };
                            };
                        };
                    };
                };
            };
            403: components["responses"]["Forbidden"];
            default: components["responses"]["Error"];
        };
    };
    exportComparison: {
        parameters: {
            query?: {
                /** @description `xlsx` (the default) or `csv`. */
                format?: components["schemas"]["format"];
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The file, as an attachment */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/csv": string;
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": string;
                };
            };
            400: components["responses"]["BadRequest"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Error"];
        };
    };
}
