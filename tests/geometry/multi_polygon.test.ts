import { describe, expect, it } from "@jest/globals";
import { multiPolygon as turfMultiPolygon } from "@turf/helpers";
import type GeoJSONTypes from "geojson";
import * as z from "zod";
import {
    multiGeoJsonMultiPolygon2D,
    multiGeoJsonMultiPolygon2DWithBBox,
    singleGeoJsonMultiPolygon2D,
    singleGeoJsonMultiPolygon2DWithBBox,
    singleGeoJsonMultiPolygon3D,
    singleGeoJsonMultiPolygon3DWithBBox,
} from "../../examples/geometry/multi_polygon";
import { geoJsonPolygon2D, geoJsonPolygon3D } from "../../examples/geometry/polygon";
import {
    GeoJSON2DMultiPolygon,
    GeoJSON2DMultiPolygonSchema,
    GeoJSON3DMultiPolygon,
    GeoJSON3DMultiPolygonSchema,
    GeoJSONMultiPolygon,
    GeoJSONMultiPolygonSchema,
} from "../../src";
import { failGeoJSONGeometrySchemaTest, passGeoJSONGeometrySchemaTest } from "./_helpers";
import { geoJsonPolygon4D } from "./polygon.test";

export const singleGeoJsonMultiPolygon4D = {
    type: "MultiPolygon" as const,
    coordinates: [geoJsonPolygon4D.coordinates],
};

function passGeoJSONMultiPolygonTest(value: unknown): void {
    passGeoJSONGeometrySchemaTest(
        [GeoJSONMultiPolygonSchema, GeoJSON2DMultiPolygonSchema, GeoJSON3DMultiPolygonSchema],
        value,
    );
}

function passGeoJSON2DMultiPolygonTest(value: unknown): void {
    passGeoJSONGeometrySchemaTest([GeoJSONMultiPolygonSchema, GeoJSON2DMultiPolygonSchema], value);
}

function passGeoJSON3DMultiPolygonTest(value: unknown): void {
    passGeoJSONGeometrySchemaTest([GeoJSONMultiPolygonSchema, GeoJSON3DMultiPolygonSchema], value);
}

function passGeoJSONAnyMultiPolygonTest(value: unknown): void {
    passGeoJSONGeometrySchemaTest([GeoJSONMultiPolygonSchema], value);
}

function failGeoJSONMultiPolygonTest(value: unknown): void {
    failGeoJSONGeometrySchemaTest(
        [GeoJSONMultiPolygonSchema, GeoJSON2DMultiPolygonSchema, GeoJSON3DMultiPolygonSchema],
        value,
    );
}

describe("GeoJSONMultiPolygon", () => {
    it("allows a 2D multi-polygon with one polygon", () => {
        passGeoJSON2DMultiPolygonTest(singleGeoJsonMultiPolygon2D);
    });
    it("allows a 2D multi-polygon with multiple polygons", () => {
        passGeoJSON2DMultiPolygonTest(multiGeoJsonMultiPolygon2D);
    });
    it("allows a 3D multi-polygon with one polygon", () => {
        passGeoJSON3DMultiPolygonTest(singleGeoJsonMultiPolygon3D);
    });
    it("allows a 2D multi-polygon with one polygon and bbox", () => {
        passGeoJSON2DMultiPolygonTest(singleGeoJsonMultiPolygon2DWithBBox);
    });
    it("allows a 2D multi-polygon with multiple polygons and bbox", () => {
        passGeoJSON2DMultiPolygonTest(multiGeoJsonMultiPolygon2DWithBBox);
    });
    it("allows a 3D multi-polygon with one polygon and bbox", () => {
        passGeoJSON3DMultiPolygonTest(singleGeoJsonMultiPolygon3DWithBBox);
    });
    it("allows a multi-polygon and preserves extra keys", () => {
        passGeoJSON2DMultiPolygonTest({
            ...singleGeoJsonMultiPolygon2D,
            extraKey: "extra",
        });
    });
    it("allows a multi-polygon with empty coordinates", () => {
        passGeoJSONMultiPolygonTest({ type: "MultiPolygon", coordinates: [] });
    });
    it("allows a multi-polygon with inconsistent position dimensions", () => {
        passGeoJSONAnyMultiPolygonTest({
            ...singleGeoJsonMultiPolygon2D,
            coordinates: [
                [
                    [
                        [0.0, 1.0],
                        [2.0, 2.0],
                        [0.0, 2.0, 0.0],
                        [0.0, 1.0],
                    ],
                ],
            ],
        });
    });
    it("allows a multi-polygon with inconsistent position dimensions across polygons", () => {
        passGeoJSONAnyMultiPolygonTest({
            ...singleGeoJsonMultiPolygon2D,
            coordinates: [geoJsonPolygon2D.coordinates, geoJsonPolygon3D.coordinates],
        });
    });

    it("does not allow a multi-polygon with empty inner coordinate arrays", () => {
        failGeoJSONMultiPolygonTest({ type: "MultiPolygon", coordinates: [[[]]] });
        expect(GeoJSONMultiPolygonSchema.safeParse({ type: "MultiPolygon", coordinates: [[[]]] }).success).toBe(false);
        expect(
            GeoJSONMultiPolygonSchema.safeParse({
                type: "MultiPolygon",
                coordinates: [[]],
                bbox: [0, 0, 1, 1],
            }).success,
        ).toBe(false);
        expect(
            GeoJSONMultiPolygonSchema.safeParse({
                type: "MultiPolygon",
                coordinates: [[[]]],
                bbox: [0, 0, 1, 1],
            }).success,
        ).toBe(false);
    });
    it("does not allow a 1D multi-polygon", () => {
        failGeoJSONMultiPolygonTest({ type: "MultiPolygon", coordinates: [[[[0.0], [1.0], [0.0], [0.0]]]] });
    });
    it("does not allow a 4D multi-polygon", () => {
        failGeoJSONMultiPolygonTest(singleGeoJsonMultiPolygon4D);
    });
    it("does not allow a multi-polygon without coordinates key", () => {
        failGeoJSONMultiPolygonTest({ type: "MultiPolygon" });
    });
    it("does not allow a multi-polygon with the geometry key", () => {
        failGeoJSONMultiPolygonTest({ ...singleGeoJsonMultiPolygon2D, geometry: {} });
    });
    it("does not allow a multi-polygon with the properties key", () => {
        failGeoJSONMultiPolygonTest({ ...singleGeoJsonMultiPolygon2D, properties: {} });
    });
    it("does not allow a multi-polygon with the features key", () => {
        failGeoJSONMultiPolygonTest({ ...singleGeoJsonMultiPolygon2D, features: [] });
    });
    it("does not allow a multi-polygon with the geometries key", () => {
        failGeoJSONMultiPolygonTest({ ...singleGeoJsonMultiPolygon2D, geometries: [] });
    });
    it("does not allow a multi-polygon with a polygon that is not linear ring", () => {
        failGeoJSONMultiPolygonTest({
            ...singleGeoJsonMultiPolygon2D,
            coordinates: [
                [
                    [
                        [0.0, 1.0],
                        [2.0, 2.0],
                        [0.0, 2.0],
                        [-1.0, 1.0],
                    ],
                ],
            ],
        });
    });
    it("does not allow a multi-polygon with a polygon with less than 4 positions", () => {
        failGeoJSONMultiPolygonTest({
            ...singleGeoJsonMultiPolygon2D,
            coordinates: [
                [
                    [
                        [0.0, 1.0],
                        [2.0, 2.0],
                        [0.0, 1.0],
                    ],
                ],
            ],
        });
    });
    it("does not allow a multi-polygon with invalid coordinates", () => {
        failGeoJSONMultiPolygonTest({
            ...singleGeoJsonMultiPolygon2D,
            coordinates: [
                // Not nested deep enough
                [
                    [0.0, 1.0],
                    [2.0, 2.0],
                    [0.0, 2.0],
                    [0.0, 1.0],
                ],
            ],
        });
    });
    it("does not allow a 2D multi-polygon with a non-overlapping bbox", () => {
        // This bbox is completely outside and somewhere else from the expected bbox
        failGeoJSONMultiPolygonTest({
            ...multiGeoJsonMultiPolygon2D,
            bbox: [30, 10, 20, 100],
        });
    });
    it("does not allow a 2D multi-polygon with an intersecting bbox", () => {
        // This bbox intersects with the expected bbox
        failGeoJSONMultiPolygonTest({
            ...multiGeoJsonMultiPolygon2D,
            bbox: [-1.0, -1.0, 9.0, 9.0],
        });
    });
    it("does not allow a 2D multi-polygon with a circumscribed bbox", () => {
        // This bbox completely encompasses the expected bbox
        failGeoJSONMultiPolygonTest({
            ...multiGeoJsonMultiPolygon2D,
            bbox: [-1.0, -1.0, 11.0, 11.0],
        });
    });
    it("does not allow a 3D multi-polygon with an inscribed bbox", () => {
        // This bbox is fully enclosed within the expected bbox
        failGeoJSONMultiPolygonTest({
            ...singleGeoJsonMultiPolygon3D,
            bbox: [0.25, 0.5, 1.0, 0.75, 1.0, 1.5],
        });
    });
    it("does not allow a multi-polygon with invalid bbox dimensions", () => {
        failGeoJSONMultiPolygonTest({
            ...singleGeoJsonMultiPolygon2D,
            bbox: [0.0, 1.0, 0.0, 2.0, 2.0, 0.0],
        });
    });
    it("does not allow a multi-polygon with badly formatted bbox", () => {
        failGeoJSONMultiPolygonTest({
            ...singleGeoJsonMultiPolygon2D,
            bbox: ["hello"],
        });
    });

    describe("2D", () => {
        it("allows a 2D multi-polygon", () => {
            expect(GeoJSON2DMultiPolygonSchema.parse(singleGeoJsonMultiPolygon2D)).toEqual(singleGeoJsonMultiPolygon2D);
        });
        it("does not allow a 3D multi-polygon", () => {
            expect(() => GeoJSON2DMultiPolygonSchema.parse(singleGeoJsonMultiPolygon3D)).toThrow(z.ZodError);
        });
        it("does not allow a 4D multi-polygon", () => {
            expect(() => GeoJSON2DMultiPolygonSchema.parse(singleGeoJsonMultiPolygon4D)).toThrow(z.ZodError);
        });
    });

    describe("3D", () => {
        it("allows a 3D multi-polygon", () => {
            expect(GeoJSON3DMultiPolygonSchema.parse(singleGeoJsonMultiPolygon3D)).toEqual(singleGeoJsonMultiPolygon3D);
        });
        it("does not allow a 2D multi-polygon", () => {
            expect(() => GeoJSON3DMultiPolygonSchema.parse(singleGeoJsonMultiPolygon2D)).toThrow(z.ZodError);
        });
        it("does not allow a 4D multi-polygon", () => {
            expect(() => GeoJSON3DMultiPolygonSchema.parse(singleGeoJsonMultiPolygon4D)).toThrow(z.ZodError);
        });
    });

    describe("turf.js", () => {
        it("validates 2D multi-polygon from turf.js", () => {
            const multiPolygon = turfMultiPolygon([
                [
                    [
                        [0, 0],
                        [1, 0],
                        [1, 1],
                        [0, 1],
                        [0, 0],
                    ],
                ],
            ]).geometry;
            expect(GeoJSONMultiPolygonSchema.parse(multiPolygon)).toEqual(multiPolygon);
        });

        it("validates 3D multi-polygon from turf.js", () => {
            const multiPolygon = turfMultiPolygon([
                [
                    [
                        [0, 0, 0],
                        [1, 0, 0],
                        [1, 1, 1],
                        [0, 1, 1],
                        [0, 0, 0],
                    ],
                ],
            ]).geometry;
            expect(GeoJSONMultiPolygonSchema.parse(multiPolygon)).toEqual(multiPolygon);
        });

        it("validates multi-polygon with multiple polygons from turf.js", () => {
            const multiPolygon = turfMultiPolygon([
                [
                    [
                        [0, 0],
                        [1, 0],
                        [1, 1],
                        [0, 1],
                        [0, 0],
                    ],
                ],
                [
                    [
                        [2, 2],
                        [3, 2],
                        [3, 3],
                        [2, 3],
                        [2, 2],
                    ],
                ],
            ]).geometry;
            expect(GeoJSONMultiPolygonSchema.parse(multiPolygon)).toEqual(multiPolygon);
        });
    });
});

/**
 * Invalid GeoJSON MultiPolygon to test types
 */
export const invalidGeoJsonMultiPolygon: GeoJSONMultiPolygon = {
    // @ts-expect-error -- THIS SHOULD FAIL
    type: "Hello",
    coordinates: [
        [
            // @ts-expect-error -- THIS SHOULD FAIL
            ["[0.0, 0.0],"[(1.0, 0.0)], [0.0, 0.0]],
        ],
    ],
    // @ts-expect-error -- THIS SHOULD FAIL
    bbox: [0.0],
    // @ts-expect-error -- THIS SHOULD FAIL
    features: [],
    // @ts-expect-error -- THIS SHOULD FAIL
    geometries: [],
    // @ts-expect-error -- THIS SHOULD FAIL
    properties: {},
    // @ts-expect-error -- THIS SHOULD FAIL
    geometry: {},
    otherKey: "allowed",
};

/**
 * Invalid 2D GeoJSON MultiPolygon to test types
 */
export const invalidGeoJsonMultiPolygon2D: GeoJSON2DMultiPolygon = {
    // @ts-expect-error -- THIS SHOULD FAIL
    type: "Hello",
    coordinates: [
        [
            // @ts-expect-error -- THIS SHOULD FAIL
            ["[0.0, 0.0],"[(1.0, 0.0)], [0.0, 0.0]],
        ],
    ],
    // @ts-expect-error -- THIS SHOULD FAIL
    bbox: [0.0],
    // @ts-expect-error -- THIS SHOULD FAIL
    features: [],
    // @ts-expect-error -- THIS SHOULD FAIL
    geometries: [],
    // @ts-expect-error -- THIS SHOULD FAIL
    properties: {},
    // @ts-expect-error -- THIS SHOULD FAIL
    geometry: {},
    otherKey: "allowed",
};
export const invalidGeoJsonMultiPolygon2DPositionsTooSmall: GeoJSON2DMultiPolygon = {
    // @ts-expect-error -- THIS SHOULD FAIL
    type: "Hello",
    // @ts-expect-error -- THIS SHOULD FAIL
    coordinates: [[[0.0], [1.0], [0.0], [0.0]]],
    // @ts-expect-error -- THIS SHOULD FAIL
    bbox: [0.0, 0.0],
};
export const invalidGeoJsonMultiPolygon2DPositionsTooBig: GeoJSON2DMultiPolygon = {
    // @ts-expect-error -- THIS SHOULD FAIL
    type: "Hello",
    coordinates: [
        [
            // @ts-expect-error -- THIS SHOULD FAIL
            [0.0, 0.0, 0.0],
            // @ts-expect-error -- THIS SHOULD FAIL
            [1.0, 0.0, 0.0],
            // @ts-expect-error -- THIS SHOULD FAIL
            [0.0, 0.0, 0.0],
            // @ts-expect-error -- THIS SHOULD FAIL
            [0.0, 0.0, 0.0],
        ],
    ],
    // @ts-expect-error -- THIS SHOULD FAIL
    bbox: [0.0, 0.0, 0.0],
};

/**
 * Invalid 3D GeoJSON MultiPolygon to test types
 */
export const invalidGeoJsonMultiPolygon3D: GeoJSON3DMultiPolygon = {
    // @ts-expect-error -- THIS SHOULD FAIL
    type: "Hello",
    coordinates: [
        [
            // @ts-expect-error -- THIS SHOULD FAIL
            ["[0.0, 0.0, 0.0]", [1.0, 0.0, 0.0], [0.0, 0.0, 0.0]],
        ],
    ],
    // @ts-expect-error -- THIS SHOULD FAIL
    bbox: [0.0],
    // @ts-expect-error -- THIS SHOULD FAIL
    features: [],
    // @ts-expect-error -- THIS SHOULD FAIL
    geometries: [],
    // @ts-expect-error -- THIS SHOULD FAIL
    properties: {},
    // @ts-expect-error -- THIS SHOULD FAIL
    geometry: {},
    otherKey: "allowed",
};
export const invalidGeoJsonMultiPolygon3DPositionsTooSmall: GeoJSON3DMultiPolygon = {
    // @ts-expect-error -- THIS SHOULD FAIL
    type: "Hello",
    coordinates: [
        [
            [
                // @ts-expect-error -- THIS SHOULD FAIL
                [0.0, 0.0],
                // @ts-expect-error -- THIS SHOULD FAIL
                [1.0, 0.0],
                // @ts-expect-error -- THIS SHOULD FAIL
                [0.0, 0.0],
                // @ts-expect-error -- THIS SHOULD FAIL
                [0.0, 0.0],
            ],
        ],
    ],
    // @ts-expect-error -- THIS SHOULD FAIL
    bbox: [0.0, 0.0],
};
export const invalidGeoJsonMultiPolygon3DPositionsTooBig: GeoJSON3DMultiPolygon = {
    // @ts-expect-error -- THIS SHOULD FAIL
    type: "Hello",
    coordinates: [
        [
            [
                // @ts-expect-error -- THIS SHOULD FAIL
                [0.0, 0.0, 0.0, 0.0],
                // @ts-expect-error -- THIS SHOULD FAIL
                [1.0, 0.0, 0.0, 0.0],
                // @ts-expect-error -- THIS SHOULD FAIL
                [0.0, 0.0, 0.0, 0.0],
                // @ts-expect-error -- THIS SHOULD FAIL
                [0.0, 0.0, 0.0, 0.0],
            ],
        ],
    ],
    // @ts-expect-error -- THIS SHOULD FAIL
    bbox: [0.0, 0.0, 0.0],
};

/**
 * Test that types match with @types/geojson
 */
export const multiPolygon1: GeoJSONTypes.MultiPolygon = multiGeoJsonMultiPolygon2D;
export const multiPolygon2: GeoJSONTypes.MultiPolygon = singleGeoJsonMultiPolygon3D;
export const multiPolygon3: GeoJSONTypes.MultiPolygon = singleGeoJsonMultiPolygon3D as GeoJSONMultiPolygon;

/**
 * Test that @types/geojson matches our types
 */
export const multiPolygon4: GeoJSONMultiPolygon = multiPolygon1;

/**
 * Test that turf.js matches our types
 */
export const multiPolygon5: GeoJSONMultiPolygon = turfMultiPolygon([
    [
        [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
            [0, 0],
        ],
    ],
]).geometry;
export const multiPolygon6: GeoJSONMultiPolygon = turfMultiPolygon([
    [
        [
            [0, 0, 0],
            [1, 0, 0],
            [1, 1, 1],
            [0, 1, 1],
            [0, 0, 0],
        ],
    ],
]).geometry;
