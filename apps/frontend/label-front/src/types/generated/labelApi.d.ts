// Generated from apps/backend/label-service/docs/openapi.yml by scripts/openapi-types.mjs. Do not edit: run `npm run openapi:types`.

export interface components {
    schemas: {
        Error: {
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
            key: "camera" | "lidar" | "radar";
            group: string;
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
            taskType: "annotate";
            classes: components["schemas"]["JobClass"][];
            sensors: components["schemas"]["JobSensor"][];
            /** @description How many annotators label each frame. */
            redundancy: number;
            selection?: {
                kind: "filter" | "manifest";
                spec?: Record<string, unknown>;
            };
            status: "draft" | "active" | "paused" | "completed" | "archived";
            isPublic: boolean;
            tasksCount: number;
            createdAt: string;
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
            taskType: "annotate";
            classes: components["schemas"]["JobClass"][];
            sensors: components["schemas"]["JobSensor"][];
            /** @description How many annotators label each frame. */
            redundancy: number;
            selection?: {
                kind: "filter" | "manifest";
                spec?: Record<string, unknown>;
            };
            status: "draft" | "active" | "paused" | "completed" | "archived";
            isPublic: boolean;
            tasksCount: number;
            createdAt: string;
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
            taskType: "annotate";
            classes: components["schemas"]["JobClass"][];
            sensors: components["schemas"]["JobSensor"][];
            /** @description How many annotators label each frame. */
            redundancy: number;
            selection?: {
                kind: "filter" | "manifest";
                spec?: Record<string, unknown>;
            };
            status: "draft" | "active" | "paused" | "completed" | "archived";
            isPublic: boolean;
            tasksCount: number;
            createdAt: string;
            updatedAt: string;
            progress: components["schemas"]["JobProgress"];
            dataset?: {
                _id: string;
                name: string;
                owner: {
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
            source: "human" | "model" | "import";
            score?: number;
        };
        MaskView: {
            url: string;
            width: number;
            height: number;
        };
        AnnotationView: {
            status: "draft" | "done" | "skipped";
            objects: components["schemas"]["BoxObject"][];
            mask?: components["schemas"]["MaskView"];
            updatedAt: string;
        };
        SavedAnnotation: {
            status: "draft" | "done" | "skipped";
            objects: components["schemas"]["BoxObject"][];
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
                    kind: "image";
                    url: string;
                } | {
                    key: string;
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
                kind: "user" | "group";
                id: string;
            };
            visibility: "private" | "public";
            groups: {
                name: string;
                images: number;
                jsons: number;
            }[];
            imageCount: number;
            importStatus?: string;
        };
        CreateJobBody: {
            name: string;
            description?: string;
            datasetId: string;
            taskType: "annotate";
            sensors: {
                key: "camera" | "lidar" | "radar";
                group: string;
                kind: "image" | "points";
                variant?: string;
            }[];
            classes: {
                key?: string;
                name: string;
                color?: string;
                hotkey?: string;
                tools: ("box" | "mask")[];
                modelClass?: string;
            }[];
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
            kind: "manifest";
            content?: string;
            format?: "csv" | "jsonl";
        } | {
            kind: "filter";
            sampleN?: number;
            seed?: number;
        };
        NextBody: {
            excludeTaskIds: string[];
        };
        SaveAnnotationBody: {
            objects: {
                id: string;
                classKey: string;
                bbox: [number, number, number, number];
                source: "human" | "model" | "import";
                score?: number;
            }[];
            elapsedMs?: number;
        };
        FinishBody: {
            elapsedMs?: number;
        };
    };
}
