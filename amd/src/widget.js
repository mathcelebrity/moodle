// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Fits the height of the solver frame to its content.
 *
 * The frame reports its height in a message. A message counts only when it comes from the MathCelebrity site and from a
 * frame of this block, and only a height within bounds is used. Nothing else in a message is read.
 *
 * @module     block_mathcelebrity/widget
 * @copyright  2026 MathCelebrity LLC
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

const ORIGIN = 'https://www.mathcelebrity.com';
const MIN_HEIGHT = 80;
const MAX_HEIGHT = 50000;

const frames = new Set();

/**
 * Sets the height of the frame that sent the message.
 *
 * @param {MessageEvent} event
 */
const onMessage = (event) => {
    const data = event.data;
    if (event.origin !== ORIGIN || !data || data.type !== 'mathcelebrity-widget-height') {
        return;
    }
    if (!Number.isFinite(data.height) || data.height < MIN_HEIGHT || data.height > MAX_HEIGHT) {
        return;
    }
    frames.forEach((frame) => {
        if (!frame.isConnected) {
            // The block was taken off the page.
            frames.delete(frame);
        } else if (event.source === frame.contentWindow) {
            frame.style.height = Math.ceil(data.height) + 'px';
        }
    });
    if (!frames.size) {
        window.removeEventListener('message', onMessage);
    }
};

/**
 * Starts one block.
 *
 * @param {string} id The id of the box around the frame.
 */
export const init = (id) => {
    const frame = document.getElementById(id)?.querySelector('iframe.block-mathcelebrity-frame');
    if (!frame || frames.has(frame)) {
        return;
    }
    frames.add(frame);
    // Adding the same listener again has no effect, so all blocks on a page share one.
    window.addEventListener('message', onMessage);
    // The solver reports its height as soon as it has loaded, so it starts only now.
    frame.src = frame.dataset.src;
};
