# /// script
# requires-python = ">=3.11"
# dependencies = ["moderngl==5.12.0"]
# ///
"""Run the game's two GLSL passes on a standalone OpenGL context, with no browser."""
import json
import struct
import sys
from pathlib import Path

import moderngl as gl

base = Path(sys.argv[1])
model = json.loads((base / 'scene.json').read_text(encoding='utf-8'))
context = gl.create_standalone_context(require=330)
print(context.info['GL_RENDERER'])

def shader(source):
    return '#version 330 core\n' + source.replace('precision highp float;', '').replace('precision highp int;', '')

def program(vs, fs):
    return context.program(vertex_shader=shader(model[vs]), fragment_shader=shader(model[fs]))

def values(program, params):
    for name, data in params.items():
        if name not in program:
            continue
        if isinstance(data, list):
            size = program[name].array_length * program[name].dimension
            program[name].write(struct.pack(f'{size}f', *data[:size]))
        else:
            program[name].value = data

geo = program('gv','gf')
ink = program('pv','pf')
noise = context.texture((256,256), 4, (base/'noise.bin').read_bytes())
noise.use(0)
for p in (geo,ink):
    if 'tZ' in p:
        p['tZ'].value = 0

tri = context.buffer(struct.pack('9f',-1,-1,0,3,-1,0,-1,3,0))
quad = context.vertex_array(ink, [(tri,'3f','position')])
objects = []
for i in range(model['count']):
    vertices = context.buffer((base/f'{i}.v').read_bytes())
    indices = context.buffer((base/f'{i}.i').read_bytes())
    objects.append(context.vertex_array(geo, [(vertices,'3f 3f 3f 3f 2f','position','normal','color','aInfo','uv')],indices))

size = None
for draw in model['draws']:
    if size != tuple(draw['size']):
        if size:
            for resource in [intermediate, output, *buffers, final]:
                resource.release()
        size = tuple(draw['size'])
        buffers = [context.texture(size,4), context.texture(size,4), context.depth_texture(size)]
        buffers[2].compare_func = ''
        for i,(name,tex) in enumerate(zip(['tC','tN','tD'],buffers)):
            tex.filter = gl.NEAREST,gl.NEAREST
            tex.repeat_x = tex.repeat_y = False
            ink[name].value = i+1
        intermediate = context.framebuffer(buffers[:2], buffers[2])
        final = context.texture(size,4)
        output = context.framebuffer([final])
    intermediate.use()
    # The edge pass uses the lower ink strength of the two neighbours.
    # Give empty neighbours ink as well. Depth still controls transparency.
    intermediate.clear(alpha=(7 << 4) / 255 if draw['outline'] else 0)
    context.enable(gl.DEPTH_TEST)
    context.depth_func = '<='
    values(geo,draw['geometry'])
    for mesh in draw['meshes']:
        values(geo,{'modelMatrix':mesh['matrix']})
        objects[mesh['index']].render()
    output.use()
    context.disable(gl.DEPTH_TEST)
    values(ink,draw['ink'])
    noise.use(0)
    for i,tex in enumerate(buffers):
        tex.use(i+1)
    quad.render()
    (base/(draw['name']+'.rgba')).write_bytes(output.read(components=4))
