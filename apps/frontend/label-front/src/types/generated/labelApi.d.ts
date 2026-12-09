// Generated from apps/backend/label-service/docs/openapi.yml by tools/openapi-types. Do not edit: run `npm run openapi:types`.

export interface paths {
    "/jobs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List jobs
         * @description Signed out, the publicly shared active jobs.
         */
        get: operations["listJobs"];
        put?: never;
        /** Create a draft job on a dataset you manage */
        post: operations["createJob"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/jobs/formats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List the label formats for export and import */
        get: operations["listFormats"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/jobs/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read a job and its progress */
        get: operations["getJob"];
        put?: never;
        post?: never;
        /** Delete a job with its frames and labels */
        delete: operations["deleteJob"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/jobs/{id}/visibility": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Share a job publicly, or stop */
        put: operations["setJobVisibility"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/jobs/{id}/model-mapping": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Set the detector names of the job’s classes */
        put: operations["setModelClassMapping"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/jobs/{id}/materialize": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Build a draft job’s frames from its dataset */
        post: operations["materializeTasks"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/jobs/{id}/activate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Open a job for labeling */
        post: operations["activateJob"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/jobs/{id}/pause": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Pause labeling */
        post: operations["pauseJob"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/jobs/{id}/resume": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Resume a paused job */
        post: operations["resumeJob"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/jobs/{id}/archive": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Archive a job */
        post: operations["archiveJob"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/jobs/{id}/next": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Take the next frame to label
         * @description Leases an answer slot on the frame for five minutes. `data` is null when there is nothing left for you.
         */
        post: operations["nextTask"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/jobs/{id}/tasks/at/{index}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read the frame at a position in the job
         * @description `data` is null past the end.
         */
        get: operations["getTaskAtIndex"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/jobs/{id}/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Download the labels */
        get: operations["exportJob"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/jobs/{id}/import": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Import labels from a zip */
        post: operations["importLabels"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/jobs/{id}/stats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read a job’s totals per class, stratum and annotator */
        get: operations["jobStats"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tasks/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read one frame and its labels */
        get: operations["getTask"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tasks/{id}/annotation": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Save your boxes on a frame */
        put: operations["saveAnnotation"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tasks/{id}/annotation/mask": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Save your mask on a frame */
        put: operations["saveMask"];
        post?: never;
        /** Remove your mask from a frame */
        delete: operations["clearMask"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tasks/{id}/annotation/done": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Finish a frame */
        post: operations["finishDone"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tasks/{id}/annotation/skip": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Skip a frame */
        post: operations["finishSkip"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/groups": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List the groups you belong to */
        get: operations["myGroups"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/datasets": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List the datasets you can build a job on */
        get: operations["myDatasets"];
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
        Error: {
            /** @constant */
            success: false;
            message: string;
        } & {
            [key: string]: unknown;
        };
        JobClass: {
            key: string;
            name: string;
            color: string;
            hotkey?: string;
            tools: ("box" | "mask")[];
            /** @description The value this class has in a mask. Never renumbered. */
            maskIndex: number;
            modelClass?: string;
        };
        JobSensor: {
            /** @enum {string} */
            key: "camera" | "lidar" | "radar";
            group: string;
            /** @enum {string} */
            kind: "image" | "points";
            variant?: string;
        };
        Job: {
            _id: string;
            name: string;
            description?: string;
            /** @description Left out for readers who are not members of the dataset. */
            createdBy?: {
                userId: string;
                email: string;
                name?: string;
            };
            datasetId?: string;
            /** @enum {string} */
            taskType: "annotate";
            classes: components["schemas"]["JobClass"][];
            sensors: components["schemas"]["JobSensor"][];
            /** @description How many annotators label each frame. */
            redundancy: number;
            selection?: {
                /** @enum {string} */
                kind: "filter" | "manifest";
                spec?: Record<string, unknown>;
            };
            /** @enum {string} */
            status: "draft" | "active" | "paused" | "completed" | "archived";
            isPublic: boolean;
            tasksCount: number;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
        };
        JobProgress: {
            tasks: number;
            /** @description Frames that reached the redundancy. */
            completed: number;
            done: number;
            skipped: number;
            myDone: number;
        };
        JobWithProgress: {
            _id: string;
            name: string;
            description?: string;
            /** @description Left out for readers who are not members of the dataset. */
            createdBy?: {
                userId: string;
                email: string;
                name?: string;
            };
            datasetId?: string;
            /** @enum {string} */
            taskType: "annotate";
            classes: components["schemas"]["JobClass"][];
            sensors: components["schemas"]["JobSensor"][];
            /** @description How many annotators label each frame. */
            redundancy: number;
            selection?: {
                /** @enum {string} */
                kind: "filter" | "manifest";
                spec?: Record<string, unknown>;
            };
            /** @enum {string} */
            status: "draft" | "active" | "paused" | "completed" | "archived";
            isPublic: boolean;
            tasksCount: number;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
            progress: components["schemas"]["JobProgress"];
        };
        JobDetail: {
            _id: string;
            name: string;
            description?: string;
            /** @description Left out for readers who are not members of the dataset. */
            createdBy?: {
                userId: string;
                email: string;
                name?: string;
            };
            datasetId?: string;
            /** @enum {string} */
            taskType: "annotate";
            classes: components["schemas"]["JobClass"][];
            sensors: components["schemas"]["JobSensor"][];
            /** @description How many annotators label each frame. */
            redundancy: number;
            selection?: {
                /** @enum {string} */
                kind: "filter" | "manifest";
                spec?: Record<string, unknown>;
            };
            /** @enum {string} */
            status: "draft" | "active" | "paused" | "completed" | "archived";
            isPublic: boolean;
            tasksCount: number;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
            progress: components["schemas"]["JobProgress"];
            dataset?: {
                _id: string;
                name: string;
                owner: {
                    /** @enum {string} */
                    kind: "user" | "group";
                    id: string;
                };
            };
            canLabel: boolean;
            canManage: boolean;
        };
        RemovedJob: {
            tasks: number;
            annotations: number;
            suggestions: number;
        };
        MaterializeResult: {
            tasks: number;
            missing: string[];
            /** @description Frames that have a file for each overlay sensor. */
            sensors: {
                [key: string]: number;
            };
        };
        Format: {
            id: string;
            name: string;
            description: string;
            boxes: boolean;
            masks: boolean;
        };
        ImportReport: {
            format: string;
            formatName: string;
            dryRun: boolean;
            /** @enum {string} */
            as: "suggestions" | "done";
            frames: {
                inFile: number;
                matched: number;
                unmatched: number;
                unmatchedSample: string[];
            };
            classes: {
                name: string;
                boxes: number;
                maskFrames: number;
                target: string | null;
                matched: boolean;
            }[];
            boxes: number;
            maskFrames: number;
            createdClasses: string[];
            warnings: string[];
        };
        JobStats: {
            tasks: number;
            completed: number;
            done: number;
            skipped: number;
            objects: number;
            perClass: {
                classKey: string;
                name: string;
                boxes: number;
                pixels: number;
            }[];
            perStratum: {
                stratum: string;
                tasks: number;
                completed: number;
            }[];
            /** @description For the job’s managers only. */
            perUser?: {
                userEmail: string;
                userName?: string;
                done: number;
                skipped: number;
            }[];
        };
        BoxObject: {
            id: string;
            classKey: string;
            /** @description [x, y, width, height] in frame pixels. */
            bbox: number[];
            /** @enum {string} */
            source: "human" | "model" | "import";
            score?: number;
        };
        MaskView: {
            url: string;
            width: number;
            height: number;
        };
        AnnotationView: {
            /** @enum {string} */
            status: "draft" | "done" | "skipped";
            objects: components["schemas"]["BoxObject"][];
            mask?: components["schemas"]["MaskView"];
            /** Format: date-time */
            updatedAt: string;
        };
        SavedAnnotation: {
            /** @enum {string} */
            status: "draft" | "done" | "skipped";
            objects: components["schemas"]["BoxObject"][];
            /** Format: date-time */
            updatedAt: string;
            mask?: {
                width: number;
                height: number;
            };
        };
        TaskItem: {
            task: {
                _id: string;
                jobId: string;
                order: number;
                stratum?: string;
                sensors?: {
                    key: string;
                    kind: string;
                }[];
            };
            images: {
                frame: {
                    url: string;
                    width?: number;
                    height?: number;
                    stem?: string;
                };
                sensors: ({
                    key: string;
                    /** @constant */
                    kind: "image";
                    url: string;
                } | {
                    key: string;
                    /** @constant */
                    kind: "points";
                    points: {
                        u: number;
                        v: number;
                        value?: number;
                    }[];
                })[];
            };
            position: {
                index: number;
                total: number;
            };
            annotation: {
                count: number;
                mine: components["schemas"]["AnnotationView"] | null;
                latest: components["schemas"]["AnnotationView"] | null;
            };
            suggestions: {
                objects: components["schemas"]["BoxObject"][];
                mask?: components["schemas"]["MaskView"];
            } | null;
        };
        MyGroup: {
            groupId: string;
            name: string;
            role: string;
        };
        Dataset: {
            _id: string;
            name: string;
            description?: string;
            owner: {
                /** @enum {string} */
                kind: "user" | "group";
                id: string;
            };
            /** @enum {string} */
            visibility: "private" | "public";
            groups: {
                name: string;
                images: number;
                jsons: number;
            }[];
            imageCount: number;
            importStatus?: string;
        };
        /**
         * @default worker
         * @enum {string}
         */
        role: "worker" | "admin";
        CreateJobBody: {
            name: string;
            description?: string;
            datasetId: string;
            /**
             * @default annotate
             * @enum {string}
             */
            taskType: "annotate";
            sensors: {
                /** @enum {string} */
                key: "camera" | "lidar" | "radar";
                group: string;
                /**
                 * @default image
                 * @enum {string}
                 */
                kind: "image" | "points";
                variant?: string;
            }[];
            classes: {
                key?: string;
                name: string;
                color?: string;
                hotkey?: string;
                /**
                 * @default [
                 *       "box",
                 *       "mask"
                 *     ]
                 */
                tools: ("box" | "mask")[];
                modelClass?: string;
            }[];
            /** @default 1 */
            redundancy: number;
        };
        JobVisibilityBody: {
            isPublic: boolean;
        };
        ModelClassMappingBody: {
            mapping: {
                [key: string]: string | null;
            };
        };
        MaterializeBody: {
            /** @constant */
            kind: "manifest";
            content?: string;
            /** @enum {string} */
            format?: "csv" | "jsonl";
        } | {
            /** @constant */
            kind: "filter";
            sampleN?: number;
            seed?: number;
        };
        NextBody: {
            /** @default [] */
            excludeTaskIds: string[];
        };
        id: string;
        index: number;
        /**
         * @default visin
         * @enum {string}
         */
        format: "yolo" | "coco" | "voc" | "semantic-png" | "visin" | "manifest";
        /**
         * @default done
         * @enum {string}
         */
        include: "done" | "all";
        /**
         * @default false
         * @enum {string}
         */
        dryRun: "true" | "false";
        /**
         * @default suggestions
         * @enum {string}
         */
        as: "suggestions" | "done";
        /** @enum {string} */
        "properties-format": "yolo" | "coco" | "voc" | "semantic-png" | "visin";
        classMap: string;
        SaveAnnotationBody: {
            objects: {
                id: string;
                classKey: string;
                bbox: [
                    number,
                    number,
                    number,
                    number
                ];
                /**
                 * @default human
                 * @enum {string}
                 */
                source: "human" | "model" | "import";
                score?: number;
            }[];
            elapsedMs?: number;
        };
        FinishBody: {
            elapsedMs?: number;
        };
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
        /** @description No credential, or one that is invalid or expired */
        Unauthorized: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description The caller may not do this */
        Forbidden: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description No such job or task */
        NotFound: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description The job’s state does not allow this */
        Conflict: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description The upload is larger than allowed */
        TooLarge: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description Too many requests */
        RateLimited: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Error"];
            };
        };
        /** @description Any other failure */
        Unexpected: {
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
    listJobs: {
        parameters: {
            query?: {
                role?: components["schemas"]["role"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["JobWithProgress"][];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            default: components["responses"]["Unexpected"];
        };
    };
    createJob: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateJobBody"];
            };
        };
        responses: {
            /** @description Done */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["Job"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            default: components["responses"]["Unexpected"];
        };
    };
    listFormats: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["Format"][];
                    };
                };
            };
            429: components["responses"]["RateLimited"];
            default: components["responses"]["Unexpected"];
        };
    };
    getJob: {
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
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["JobDetail"];
                    };
                };
            };
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Unexpected"];
        };
    };
    deleteJob: {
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
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["RemovedJob"];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Unexpected"];
        };
    };
    setJobVisibility: {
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
                "application/json": components["schemas"]["JobVisibilityBody"];
            };
        };
        responses: {
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["Job"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Unexpected"];
        };
    };
    setModelClassMapping: {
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
                "application/json": components["schemas"]["ModelClassMappingBody"];
            };
        };
        responses: {
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["Job"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Unexpected"];
        };
    };
    materializeTasks: {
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
                "application/json": components["schemas"]["MaterializeBody"];
            };
        };
        responses: {
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["MaterializeResult"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Unexpected"];
        };
    };
    activateJob: {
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
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["Job"];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Unexpected"];
        };
    };
    pauseJob: {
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
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["Job"];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Unexpected"];
        };
    };
    resumeJob: {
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
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["Job"];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Unexpected"];
        };
    };
    archiveJob: {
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
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["Job"];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Unexpected"];
        };
    };
    nextTask: {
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
                "application/json": components["schemas"]["NextBody"];
            };
        };
        responses: {
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["TaskItem"] | null;
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Unexpected"];
        };
    };
    getTaskAtIndex: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: components["schemas"]["id"];
                index: components["schemas"]["index"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["TaskItem"] | null;
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Unexpected"];
        };
    };
    exportJob: {
        parameters: {
            query?: {
                format?: components["schemas"]["format"];
                include?: components["schemas"]["include"];
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/zip": string;
                    "application/json": Record<string, unknown>;
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Unexpected"];
        };
    };
    importLabels: {
        parameters: {
            query?: {
                dryRun?: components["schemas"]["dryRun"];
                as?: components["schemas"]["as"];
                format?: components["schemas"]["properties-format"];
                classMap?: components["schemas"]["classMap"];
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/zip": string;
            };
        };
        responses: {
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["ImportReport"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            413: components["responses"]["TooLarge"];
            default: components["responses"]["Unexpected"];
        };
    };
    jobStats: {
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
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["JobStats"];
                    };
                };
            };
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Unexpected"];
        };
    };
    getTask: {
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
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["TaskItem"];
                    };
                };
            };
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Unexpected"];
        };
    };
    saveAnnotation: {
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
                "application/json": components["schemas"]["SaveAnnotationBody"];
            };
        };
        responses: {
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["SavedAnnotation"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Unexpected"];
        };
    };
    saveMask: {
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
                "application/octet-stream": string;
            };
        };
        responses: {
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["SavedAnnotation"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Unexpected"];
        };
    };
    clearMask: {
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
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Unexpected"];
        };
    };
    finishDone: {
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
                "application/json": components["schemas"]["FinishBody"];
            };
        };
        responses: {
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["SavedAnnotation"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Unexpected"];
        };
    };
    finishSkip: {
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
                "application/json": components["schemas"]["FinishBody"];
            };
        };
        responses: {
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["SavedAnnotation"];
                    };
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            409: components["responses"]["Conflict"];
            default: components["responses"]["Unexpected"];
        };
    };
    myGroups: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["MyGroup"][];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            default: components["responses"]["Unexpected"];
        };
    };
    myDatasets: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Done */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                        data: components["schemas"]["Dataset"][];
                    };
                };
            };
            401: components["responses"]["Unauthorized"];
            default: components["responses"]["Unexpected"];
        };
    };
}
