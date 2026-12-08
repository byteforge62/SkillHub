import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  SphereGeometry,
  TorusGeometry,
} from "three";

/**
 * Builds the 3D model for one node category.
 *
 * Every node used to be the same box, which read as a placeholder. Each
 * category now gets a small prop built from primitives: a monitor for the
 * client, a rack for a server, stacked discs for a database, a stack of cards
 * for a queue, a badge for a security boundary and a crate for a container.
 *
 * All meshes in a model share the single material passed in, so selection,
 * flow-step glow and the idle emissive value animate the whole node at once.
 * The caller owns the returned geometries and is expected to dispose them.
 */
const box = (width, height, depth) => new BoxGeometry(width, height, depth);
const disc = (radius, height, segments = 24) =>
  new CylinderGeometry(radius, radius, height, segments);

export const createNodeModel = (category, materials) => {
  const bodyMaterial = materials?.body || materials;
  const detailMaterial = materials?.detail || bodyMaterial;

  const group = new Group();
  const geometries = [];

  const add = (geometry, position = [0, 0, 0], rotation = null, material = bodyMaterial) => {
    geometries.push(geometry);
    const mesh = new Mesh(geometry, material);
    mesh.position.set(position[0], position[1], position[2]);
    if (rotation) mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
    group.add(mesh);
    return mesh;
  };

  switch (category) {
    case "client": {
      // A screen on a stand: the browser/device that starts the interaction.
      add(box(1.5, 0.92, 0.1), [0, 0.26, 0]);
      add(box(1.16, 0.64, 0.04), [0, 0.28, 0.08], null, detailMaterial);
      add(box(0.12, 0.3, 0.12), [0, -0.28, 0]);
      add(box(0.7, 0.08, 0.36), [0, -0.46, 0.02]);
      break;
    }

    case "server": {
      // A rack with drive slots and two status lights.
      add(box(0.9, 1.36, 0.72), [0, 0, 0]);
      [0.44, 0.18, -0.08, -0.34].forEach((y) => {
        add(box(0.74, 0.1, 0.05), [0, y, 0.38], null, detailMaterial);
      });
      add(new SphereGeometry(0.045, 12, 12), [0.3, 0.52, 0.38], null, detailMaterial);
      add(new SphereGeometry(0.045, 12, 12), [0.3, -0.5, 0.38], null, detailMaterial);
      break;
    }

    case "database": {
      // Stacked platters read as storage far faster than a cube does.
      add(disc(0.56, 0.3), [0, 0.38, 0]);
      add(disc(0.56, 0.3), [0, 0.04, 0]);
      add(disc(0.56, 0.3), [0, -0.3, 0]);
      add(disc(0.56, 0.07), [0, 0.565, 0], null, detailMaterial);
      add(disc(0.34, 0.04), [0, 0.605, 0], null, detailMaterial);
      break;
    }

    case "queue": {
      // A stack of waiting messages, offset so the depth is visible.
      add(box(1.06, 0.17, 0.72), [0.08, 0.28, 0.1]);
      add(box(1.06, 0.17, 0.72), [0, 0.04, 0]);
      add(box(1.06, 0.17, 0.72), [-0.08, -0.2, -0.1]);
      add(box(0.62, 0.07, 0.06), [0, 0.28, 0.47], null, detailMaterial);
      add(box(0.5, 0.06, 0.2), [0, -0.44, 0.02], null, detailMaterial);
      break;
    }

    case "security": {
      // An octagonal badge with a ring: a boundary that guards the rest.
      add(disc(0.62, 0.16, 8), [0, 0, 0], [Math.PI / 2, 0, 0]);
      add(new TorusGeometry(0.64, 0.055, 10, 32), [0, 0, 0], null, detailMaterial);
      add(new SphereGeometry(0.15, 16, 16), [0, 0.02, 0.1], null, detailMaterial);
      add(box(0.09, 0.3, 0.09), [0, -0.26, 0.1], null, detailMaterial);
      break;
    }

    case "container": {
      // A shipping crate with two bands.
      add(box(1.05, 1.05, 1.05), [0, 0, 0]);
      add(box(1.12, 0.09, 1.12), [0, 0.28, 0], null, detailMaterial);
      add(box(1.12, 0.09, 1.12), [0, -0.28, 0], null, detailMaterial);
      add(box(0.22, 0.5, 1.13), [0, 0, 0], null, detailMaterial);
      break;
    }

    default: {
      add(box(1.3, 0.95, 0.5), [0, 0, 0]);
      break;
    }
  }

  return { group, geometries };
};

export default createNodeModel;
