// Generated from apps/backend/vision-service/docs/openapi.yml by scripts/openapi-types.mjs. Do not edit: run `npm run openapi:types`.

export interface components {
    schemas: {
        PaperDocumentState: {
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
            success: false;
            /** @description The kind of failure */
            error: string;
            /** @description What went wrong, naming the field or record */
            message: string;
        };
        Success: {
            success: boolean;
        };
        PaginationMeta: {
            page?: number;
            limit?: number;
            total?: number;
            pages?: number;
        };
        Training: {
            _id: string;
            uuid: string;
            name: string;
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
                unit: "frame";
            };
            description?: string;
            datasetId?: string;
            /** @description Configuration belonging to this training’s project. */
            configId?: string;
            projectId?: string;
            status: "pending" | "running" | "completed" | "failed" | "stalled";
            tags?: string[];
            startTime?: string;
            endTime?: string;
            metadata?: Record<string, unknown>;
            createdAt: string;
            updatedAt: string;
            /** @description Totals over the run's epochs, on the rows of `GET /trainings`. The costs and `currency` are left out when the run's project has not set its hardware rates. */
            metrics?: {
                totalTime: number;
                epochCount: number;
                maxEpoch: number;
                lastEpochTimestamp: string | null;
                cpuCost?: number;
                gpuCost?: number;
                totalCost?: number;
                /** @description ISO code the costs are in. */
                currency?: string;
            };
            lastSeenAt?: string;
            dataset?: {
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
            /** @description Present only on rows of `GET /trainings/deleted`. */
            deletedAt?: string;
            /** @description On dataset-filtered rows of `GET /trainings`, the kinds of output the run recorded. */
            visualizationTypes?: string[];
            /** @description On dataset-filtered rows of `GET /trainings`, each metric's best and last reading. */
            bestMetrics?: {
                /** @description Where the result sits in an epoch, e.g. `val.mean_iou`. */
                path: string;
                direction: "higher" | "lower";
                /** @description `taxonomy` when the project said, `default` when guessed from the name. */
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
            success: true;
            data: components["schemas"]["ModelReference"][];
        };
        /**
         * @description Which bytes were scored. A Hub checkpoint is its repo, a full commit and optionally a file; a local one is
         * the SHA-256 of the weights that were loaded, never a path.
         */
        Checkpoint: {
            kind: "human";
            label: string;
        } | {
            kind: "hf";
            repo: string;
            /** @description The full 40-character commit hash. */
            commit: string;
            path?: string;
        } | {
            kind: "local";
            sha256: string;
            label: string;
        };
        ValidationReason: {
            /** @description A stable code, listed with how to fix it in the Evaluations guide. */
            code: string;
            /** @description What it is about. */
            detail?: string;
        };
        ValidationReport: {
            /** @description The rules that judged it. */
            version: 2;
            /**
             * @description How much the evaluator reported about the run. It labels a result and never decides whether it is ranked.
             * `observed`: it sent the data, the protocol digest and its own package and version, and each matched the
             * suite. `reported`: ranked on the submitter's word, with none or only some of that evidence (what was sent
             * matched). `attested`: a manager promoted an old result and vouched for it; nothing was observed, and none
             * is invented. `none`: no suite. Every level is the submitter's word, never verified.
             */
            evidence: "observed" | "reported" | "attested" | "none";
            /**
             * @description `eligible` may be ranked. `incomplete` lacks something the suite requires. `incompatible` measured
             * something other than the suite measures. `exploratory` named no suite. `legacy-unverified` predates suites.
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
         * against; `attested` records the manager who promoted an old result and the checkpoint and counts they
         * supplied. A promoted result never carries observed fields, because none were observed.
         */
        EvaluationEvidence: {
            kind: "observed";
            /** @description The data actually scored, in the shape a suite pins it. */
            data?: {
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
            kind: "attested";
            /** @description The manager who promoted it. */
            by?: string;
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
         * else who can read it, because it is public, sees only results a manager published, without `ownerId`, without
         * who vouched for an attested result, and with only the evaluator of the run's `provenance`.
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
            status: "completed" | "failed";
            sampleCounts?: {
                [key: string]: number;
            };
            /** @description SHA-256 of the canonical sample rows for a sample-scored evaluation. */
            samplesDigest?: string;
            evidence?: components["schemas"]["EvaluationEvidence"];
            /** @description When the writer says it ran. */
            executedAt?: string;
            /** @description When the server stored it; this orders attempts. */
            receivedAt: string;
            validation: components["schemas"]["ValidationReport"];
            /** @description Present when a manager put this result on its suite's public leaderboard. */
            publishedAt?: string;
            /** @description When a manager or an automated job verified this result. Verification does not control visibility. */
            verifiedAt?: string;
            /** @description The verifying account; omitted for public readers. */
            verifiedBy?: string;
            /** @description Present when a manager of the suite took it off the suite's leaderboard. */
            hidden?: {
                at?: string;
                reason?: string;
            };
            /** @description The evaluation this one corrects. It must be of the same suite and checkpoint. */
            supersedesId?: string;
            /** @description The live correction that replaces this result. It is never ranked or published again. */
            supersededById?: string;
            createdAt: string;
            /** @description Only on a single evaluation. The result as sent. */
            results?: Record<string, unknown>;
            /** @description Only on a single evaluation. Submitter-reported; nothing here is verified. */
            provenance?: Record<string, unknown>;
        };
        /**
         * @description What the publisher says about the data a suite scores. A declaration shown beside the results, not part of the
         * protocol, so it is not hashed and a wrong one is corrected in place. Visin holds no copy of the data, and a
         * licence listed here is the publisher's word, not something Visin has checked. Absent on a suite means unstated,
         * which is not permission to use the data.
         */
        DataTerms: {
            license?: {
                /** @description A listed licence id (the Hugging Face Hub spelling), or `other`. */
                id: string;
                name: string;
                /** @description The licence text. Always set for a listed licence. */
                url?: string;
                /** @description false when the licence forbids commercial use. Absent for `other`. */
                commercial?: boolean;
            };
            /** @description Where the data lives and its own terms are accepted. */
            sourceUrl?: string;
            /** @description The credit line or citation the data asks for. */
            credit?: string;
        };
        /**
         * @description A suite as an anonymous reader sees it. A Visin dataset is reported only as `{ kind: visin }`: its id and digest
         * belong to the deployment and are not shown.
         */
        PublicSuite: {
            slug?: string;
            version?: number;
            name?: string;
            description?: string;
            digest?: string;
            archived?: true;
            task?: string;
            split?: string;
            /** @description What the data is. `visin` carries nothing else; `hf` a repo and commit; `external` a label. */
            data?: {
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
                direction?: "max" | "min";
                unit?: string;
            };
            aggregation?: "equal-mean-of-conditions" | "sample-weighted-mean" | "pooled";
            evaluator?: {
                package?: string;
                minVersion?: string;
            };
        };
        PublicCheckpoint: {
            kind: "human";
            label: string;
        } | {
            kind: "hf";
            repo: string;
            commit: string;
            path?: string;
        } | {
            kind: "local";
            label: string;
            sha256: string;
        };
        PublicLeaderboard: {
            suite: components["schemas"]["PublicSuite"];
            selection: "latest-eligible-completed";
            /** @description The attempts behind the rows shown: every attempt of those checkpoints, published or not. */
            scope: {
                candidates?: number;
            };
            /** @description Evidence is reported by the submitter. Manager or job verification is recorded separately in verifiedAt. */
            evidence: "submitter-reported";
            /** @description When this response was computed. */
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
                /** @description Whether the evaluator sent complete evidence (observed), less (reported), or a manager vouched for an old result (attested). */
                evidenceLevel?: "observed" | "reported" | "attested" | "none";
                project?: {
                    name?: string;
                    slug?: string;
                };
                executedAt?: string;
                publishedAt?: string;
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
            evidence?: "submitter-reported";
            /** @description Whether the evaluator sent complete evidence (observed), less (reported), or a manager vouched for an old result (attested). */
            evidenceLevel?: "observed" | "reported" | "attested" | "none";
            executedAt?: string;
            publishedAt?: string;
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
                    direction?: "max" | "min";
                    unit?: string;
                };
            };
            /** @description One evaluation per checkpoint, the latest eligible completed one by server arrival time. Never the best repeat. */
            selection: "latest-eligible-completed";
            /** @description The pool that was ranked. A rank is a position within it, not among everything ever run. */
            scope: {
                candidates?: number;
                /** @description The complete authorized pool is always ranked. */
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
                /** @description How much the evaluator reported; see `validation.evidence`. */
                evidenceLevel?: "observed" | "reported" | "attested" | "none";
                project?: {
                    _id?: string;
                    name?: string;
                    slug?: string;
                };
                receivedAt?: string;
                summary?: {
                    headline?: {
                        key?: string;
                        value?: number;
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
         * better, and how the overall figure is formed. It is hashed into the suite's `digest`, so changing any
         * field is a new version. The request form is `#/SuiteProtocol` in `generated/request-schemas.json`.
         * For a sample-derived metric, `filter` optionally maps categorical attribute keys to declared values;
         * only matching samples contribute to that metric. `sampleCounts` still counts all rows in each condition.
         * False-accept and false-reject metrics may specify `missingValue` to treat absent predictions as an
         * explicitly declared non-abstaining field value; without it, absent predictions are excluded.
         */
        SuiteProtocol: Record<string, unknown>;
        Suite: {
            _id: string;
            slug: string;
            version: number;
            name: string;
            description?: string;
            /** @description The project that published it, and whose access rules apply. */
            projectId: string;
            /** @description `public` lets anyone read the protocol; it grants nothing in the project. */
            visibility: "private" | "public";
            /**
             * @description Who may publish results to its public leaderboard. `open`: a manager of any public project. `members`: only
             * the project that owns the suite. `approval`: any public project; managers review unverified submissions.
             * Verification is a label and does not control visibility.
             */
            submissions: "open" | "members" | "approval";
            dataTerms?: components["schemas"]["DataTerms"];
            createdBy: string;
            protocol: components["schemas"]["SuiteProtocol"];
            /** @description SHA-256 of the canonical protocol. Two suites with one digest score identically. */
            digest: string;
            /** @description Present once archived. New evaluations are refused; the suite and its results stay readable. */
            archivedAt?: string;
            createdAt: string;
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
            publishedAt?: string;
            hidden?: {
                at?: string;
                reason?: string;
            };
        };
        /** @description A model linked to a run, either a pointer to a Hugging Face repo or a file this deployment keeps. */
        ModelReference: components["schemas"]["HubModelReference"] | components["schemas"]["StoredModelReference"];
        HubModelReference: {
            _id: string;
            provider: "hf";
            kind: "model";
            /** @description The Hub repo id, `org/name`. */
            repo: string;
            /** @description The full commit hash the run produced. Never a branch or tag, so the link keeps naming the same bytes. */
            revision: string;
            /** @description A file or folder inside the repo, when the model is not all of it. */
            path?: string;
            /** @description The epoch the checkpoint came from. */
            epoch?: number;
            /** @description A demo Space on the Hub where anyone can try the model, `org/name`. Set with `PATCH /trainings/{id}/models/{modelId}`. */
            space?: string;
            addedAt: string;
        };
        /** @description A checkpoint this deployment keeps. It is served (`GET /trainings/{id}/models/{modelId}/file`) once `status` is `ready` and a `license` is stated. */
        StoredModelReference: {
            _id: string;
            provider: "visin";
            kind: "model";
            /** @description The stored file, as `POST /trainings/{id}/models/upload-url` returned it. */
            fileId: string;
            filename?: string;
            format: "pth" | "onnx";
            epoch?: number;
            /** @description Bytes. */
            size?: number;
            /** @description The digest of the stored file, recorded when `status` becomes `ready`. */
            sha256?: string;
            /** @description For an ONNX export, the digest of the `.pth` it was made from. Both formats of one checkpoint are the same model to evaluations and leaderboards. */
            sourceSha256?: string;
            /** @description `verifying` until the file has been read once; `failed` says why in `verifyError`. */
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
            verifiedAt?: string;
            addedAt: string;
        };
        Epoch: {
            _id?: string;
            trainingId?: string;
            training_uuid?: string;
            epoch_uuid?: string;
            epoch?: number;
            timestamp?: string;
            /** @description What the epoch reported, as sent. Conditions, classes and metrics are discovered from it. */
            results?: Record<string, unknown>;
            learning_rate?: number;
            /** @description Seconds the epoch took */
            epoch_time?: number;
            metadata?: Record<string, unknown>;
            createdAt?: string;
            updatedAt?: string;
        };
        Configuration: {
            _id?: string;
            uuid?: string;
            name?: string;
            trainingId?: string;
            config?: Record<string, unknown>;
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
            signedUrlExpiresAt?: string;
            createdAt?: string;
        };
        Benchmark: {
            _id?: string;
            name?: string;
            model?: string;
            dataset?: string;
            metrics?: Record<string, unknown>;
            createdAt?: string;
            benchmark_uuid?: string;
        };
        Comparison: {
            _id?: string;
            uuid?: string;
            name?: string;
            description?: string;
            /** @description What `itemIds` name */
            type?: "trainings" | "tests" | "benchmarks" | "epochs";
            itemIds?: string[];
            projectId?: string;
            ownerId?: string;
            metadata?: Record<string, unknown>;
            createdAt?: string;
            updatedAt?: string;
        };
        PublicProjectCard: {
            id: string;
            name: string;
            slug?: string;
            description?: string;
            owner: components["schemas"]["ResourceOwner"];
            createdAt: string;
            updatedAt: string;
            /** @description When anything last happened in it; a project older than that field reads as its last edit */
            lastActivityAt: string;
            /** @description Runs in the project */
            runs: number;
            /** @description When the latest run started; absent with no runs */
            lastRunAt?: string;
            /** @description A picture for the card, short-lived. The one the owner chose, else the cover of the public dataset most of its runs trained on. Absent when there is neither. */
            coverUrl?: string;
        };
        /** @description One name on a paper's author list, as the paper prints it. */
        PaperAuthor: {
            name: string;
            /**
             * @description Present when the name is linked to a Visin account. `confirmed`: that person accepted. `pending`: they have not
             * answered yet, which only the paper's managers and that person are told.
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
         * to the paper's managers, who also get its `ref`.
         */
        PaperResult: {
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
            visibility: "private" | "public";
            createdAt: string;
            updatedAt: string;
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
            url?: string;
            pdfUrl?: string;
            tags: string[];
            owner: components["schemas"]["ResourceOwner"];
            visibility: "private" | "public";
            createdAt: string;
            updatedAt: string;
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
            kind: "project.created";
            at: string;
            project: components["schemas"]["ActivityProject"];
        } | {
            kind: "finding.posted";
            at: string;
            project: components["schemas"]["ActivityProject"];
            finding: {
                id: string;
                title: string;
                authorKind: "person" | "assistant";
                authorLabel: string;
            };
        } | {
            kind: "training.run";
            /** @description The latest start of that day */
            at: string;
            project: components["schemas"]["ActivityProject"];
            /** @description Runs started that UTC day in that project */
            count: number;
        } | {
            kind: "evaluation.recorded";
            at: string;
            project: components["schemas"]["ActivityProject"];
            evaluation: {
                id: string;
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
            /** @description `public`: anyone can read it, signed in or not. `private`: its owner, the owning group's members, and editor groups. */
            visibility?: "private" | "public";
            /** @description Groups the project is shared with. Their current members get `contribute`. Changing the list takes `manage`. */
            editorGroupIds?: string[];
            /** @description Set while it is in the trash. */
            trashedAt?: string;
            /** @description In the trash listing, when it will be deleted for good. */
            purgeAt?: string;
            permissions?: components["schemas"]["ProjectPermissions"];
            createdAt?: string;
            updatedAt?: string;
            /** @description In a list, when anything last happened in the project (a run, an epoch, a finding, a change of settings); a project older than that field reads as its last edit. */
            lastActivityAt?: string;
            /** @description In a list, how many runs the project holds. */
            runs?: number;
            /** @description In a list, how many of those are running now. */
            runningRuns?: number;
            /** @description In a list, when the latest run started. Absent for a project with no runs. */
            lastRunAt?: string;
            stallAfterMinutes: number;
            /** @description The visualization of one of the project's runs its card shows. Absent means the card falls back to a dataset's cover. Changing it takes `manage`. */
            cover?: {
                visualizationUuid: string;
            };
            /** @description The picture its card shows, short-lived: from `cover`, or else the cover of the dataset most of its runs trained on as the caller may see it. Absent when there is neither. */
            coverUrl?: string;
            /** @description Where the project keeps its big files. Absent means `visin`. Changing it takes `manage`. */
            storage?: {
                /** @description `visin`: everything stays on this deployment, and a run's links to Hub models and its references to Hub datasets (`dataset.source: hf`) are refused with `409`. `hf`: runs may link Hugging Face Hub models and train on Hub datasets. A Visin dataset that is itself kept on the Hub is governed by the dataset, not by this setting. */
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
            kind: "user" | "group";
            id: string;
            /** @description A group's name, when you are in it; a person's name, as they agreed to show it. */
            name?: string;
            /** @description A person's handle, the address of their public page (/u/{handle}). Absent when they hid their profile. */
            handle?: string;
            /** @description A person's avatar, when they have one and agreed to show it. */
            picture?: string;
        };
        /**
         * @description What you may do with the project. Each level includes the ones before it.
         * `read`: see it. `contribute`: add runs, results and findings, and change your own
         * (a group member, or an editor group). `manage`: settings, anyone's runs, the
         * trash (a group admin). `own`: who can see it, transfer, restore or delete it for
         * good (its owner, or the owning group's owner).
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
            createdAt: string;
            /** @description Shown, never inferred, so a reader knows whether software wrote this. */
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
        CreateFindingBody: {
            sourceId?: string;
            project: string;
            training?: string;
            title: string;
            body: string;
            recommendations?: string;
            trainingIds?: string[];
        };
        CreateTrainingBody: {
            uuid?: string;
            name: string;
            kind: "training" | "inference";
            suite?: {
                slug: string;
                version: number;
            };
            progress?: {
                done: number;
                total: number;
                unit: "frame";
            };
            description?: string;
            datasetId?: string;
            dataset?: {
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
            status: string;
            tags?: string | string[];
            startTime?: string;
            endTime?: string;
            metadata?: unknown;
        };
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
        CompareTrainingsBody: {
            trainingIds: string[];
        };
        UpdateTrainingBody: {
            name?: string;
            progress?: {
                done: number;
                total: number;
                unit: "frame";
            };
            description?: string;
            datasetId?: string;
            dataset?: {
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
            startTime?: string;
            endTime?: string;
            metadata?: unknown;
        };
        CreateEpochBody: {
            trainingId: string;
            training_uuid: string;
            epoch_uuid?: string;
            system_info?: unknown;
            epoch: number;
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
            timestamp?: string;
            results: unknown;
            learning_rate?: number;
            epoch_time?: number;
            metadata?: unknown;
        };
        UpdateEpochBody: {
            timestamp?: string;
            results?: unknown;
            learning_rate?: number;
            epoch_time?: number;
            metadata?: unknown;
        };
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
        CreateBenchmarkBody: {
            benchmark_uuid?: string;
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
        CreateComparisonBody: {
            uuid?: string;
            name: string;
            description?: string;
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
        CreateProjectBody: {
            name: string;
            description?: string;
            editorGroupIds?: string[];
            visibility: "private" | "public";
            owner?: {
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
                    direction?: "higher" | "lower";
                    decimals?: number;
                    format?: "number" | "percent" | "ms" | "fps";
                }[];
                primaryMetric?: string;
                overallMetrics?: string[];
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
                provider: "visin";
            } | {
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
                    direction?: "higher" | "lower";
                    decimals?: number;
                    format?: "number" | "percent" | "ms" | "fps";
                }[];
                primaryMetric?: string;
                overallMetrics?: string[];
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
                provider: "visin";
            } | {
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
                kind: "user" | "group";
                id: string;
            };
        };
        ModelLink: {
            provider: "hf";
            kind: "model";
            repo: string;
            revision: string;
            path?: string;
            epoch?: number;
        } | {
            provider: "visin";
            kind: "model";
            fileId: string;
            format: "pth" | "onnx";
            epoch?: number;
            license?: {
                id: "cc0-1.0" | "cc-by-4.0" | "cc-by-sa-4.0" | "cc-by-nd-4.0" | "cc-by-nc-4.0" | "cc-by-nc-sa-4.0" | "cc-by-nc-nd-4.0" | "cc-by-3.0" | "cc-by-sa-3.0" | "odc-by" | "odbl" | "pddl" | "cdla-permissive-2.0" | "cdla-sharing-1.0" | "apache-2.0" | "mit" | "bsd-2-clause" | "bsd-3-clause" | "gpl-3.0";
            } | {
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
            format: "pth" | "onnx";
            size?: number;
        };
        ModelDemoBody: {
            space: string | null;
        };
        VerifyEvaluationBody: {
            verified: boolean;
        };
        EvaluationBody: {
            projectId?: string;
            uuid?: string;
            suite?: string;
            evidence?: {
                data?: {
                    kind: "visin";
                    archiveSha256: string;
                } | {
                    kind: "hf";
                    repo: string;
                    commit: string;
                } | {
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
                    ignored: string[];
                };
            };
            checkpoint?: {
                kind: "hf";
                repo: string;
                commit: string;
                path?: string;
            } | {
                kind: "local";
                sha256: string;
                label: string;
            } | {
                kind: "human";
                label: string;
            };
            source?: {
                trainingUuid?: string;
                epochUuid?: string;
                epoch?: number;
            };
            status: "completed" | "failed";
            results: {
                [key: string]: unknown;
            };
            sampleCounts?: {
                [key: string]: number;
            };
            provenance?: {
                [key: string]: unknown;
            };
            executedAt?: string;
            supersedesId?: string;
        };
        PromoteEvaluationBody: {
            evaluationId: string;
            suite: string;
            checkpoint: {
                kind: "hf";
                repo: string;
                commit: string;
                path?: string;
            } | {
                kind: "local";
                sha256: string;
                label: string;
            } | {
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
            tags: string[];
            results: {
                kind: "project" | "training" | "leaderboard";
                ref: string;
                note?: string;
            }[];
            owner?: {
                kind: "user" | "group";
                id: string;
            };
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
                kind: "project" | "training" | "leaderboard";
                ref: string;
                note?: string;
            }[];
            visibility?: "private" | "public";
        };
        AuthorshipBody: {
            linked: boolean;
        };
        CreateSuiteBody: {
            slug: string;
            version: number;
            name: string;
            description?: string;
            projectId: string;
            visibility?: "private" | "public";
            submissions?: "open" | "members" | "approval";
            dataTerms?: {
                license?: {
                    id: "cc0-1.0" | "cc-by-4.0" | "cc-by-sa-4.0" | "cc-by-nd-4.0" | "cc-by-nc-4.0" | "cc-by-nc-sa-4.0" | "cc-by-nc-nd-4.0" | "cc-by-3.0" | "cc-by-sa-3.0" | "odc-by" | "odbl" | "pddl" | "cdla-permissive-2.0" | "cdla-sharing-1.0" | "apache-2.0" | "mit" | "bsd-2-clause" | "bsd-3-clause" | "gpl-3.0";
                } | {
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
                    kind: "visin";
                    datasetId: string;
                    archiveSha256: string;
                } | {
                    kind: "hf";
                    repo: string;
                    commit: string;
                } | {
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
                classes: {
                    id: string;
                    name?: string;
                }[];
                ignoredClasses: string[];
                metrics: {
                    key: string;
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
                aggregation: "equal-mean-of-conditions" | "sample-weighted-mean" | "pooled";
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
                    kind: "visin";
                    datasetId: string;
                    archiveSha256: string;
                } | {
                    kind: "hf";
                    repo: string;
                    commit: string;
                } | {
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
                classes: {
                    id: string;
                    name?: string;
                }[];
                ignoredClasses: string[];
                metrics: {
                    key: string;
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
                aggregation: "equal-mean-of-conditions" | "sample-weighted-mean" | "pooled";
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
        UpdateSuiteBody: {
            name?: string;
            description?: string | null;
            visibility?: "private" | "public";
            submissions?: "open" | "members" | "approval";
            dataTerms?: {
                license?: {
                    id: "cc0-1.0" | "cc-by-4.0" | "cc-by-sa-4.0" | "cc-by-nd-4.0" | "cc-by-nc-4.0" | "cc-by-nc-sa-4.0" | "cc-by-nc-nd-4.0" | "cc-by-3.0" | "cc-by-sa-3.0" | "odc-by" | "odbl" | "pddl" | "cdla-permissive-2.0" | "cdla-sharing-1.0" | "apache-2.0" | "mit" | "bsd-2-clause" | "bsd-3-clause" | "gpl-3.0";
                } | {
                    id: "other";
                    name: string;
                    url?: string;
                };
                sourceUrl?: string;
                credit?: string;
            } | null;
            archived?: boolean;
        };
    };
}
