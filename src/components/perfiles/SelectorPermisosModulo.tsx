import { useMemo, useState } from 'react';
import { Box, Checkbox, Collapse, Divider, FormControlLabel, Grid, IconButton, Paper, Stack, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import type { IPermiso } from '../../types';

interface SelectorPermisosModuloProps {
  catalogo: IPermiso[];
  seleccionados: string[];
  disabled?: boolean;
  onChange: (nuevosIds: string[]) => void;
}

export function SelectorPermisosModulo({ catalogo, seleccionados, disabled = false, onChange }: SelectorPermisosModuloProps) {
  const [modulosExpandidos, setModulosExpandidos] = useState<Record<string, boolean>>({});

  const porModulo = useMemo(() => {
    const mapa: Record<string, IPermiso[]> = {};
    for (const p of catalogo) {
      if (!mapa[p.modulo]) mapa[p.modulo] = [];
      mapa[p.modulo].push(p);
    }
    return Object.entries(mapa);
  }, [catalogo]);

  const togglePermiso = (id: string) => {
    if (disabled) return;
    onChange(seleccionados.includes(id) ? seleccionados.filter((x) => x !== id) : [...seleccionados, id]);
  };

  const toggleModulo = (items: IPermiso[]) => {
    if (disabled) return;
    const idsModulo = items.map((i) => i._id);
    const todosMarcados = idsModulo.every((id) => seleccionados.includes(id));
    onChange(todosMarcados ? seleccionados.filter((id) => !idsModulo.includes(id)) : Array.from(new Set([...seleccionados, ...idsModulo])));
  };

  const toggleExpandirModulo = (modulo: string) => {
    setModulosExpandidos((prev) => ({
      ...prev,
      [modulo]: !(prev[modulo] ?? true),
    }));
  };

  return (
    <Grid container spacing={2}>
      {porModulo.map(([modulo, items]) => {
        const marcados = items.filter((i) => seleccionados.includes(i._id)).length;
        const expandido = modulosExpandidos[modulo] ?? true;

        return (
          <Grid key={modulo} size={{ xs: 12, md: 6 }}>
            <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <FormControlLabel
                  control={<Checkbox checked={marcados === items.length && items.length > 0} indeterminate={marcados > 0 && marcados < items.length} disabled={disabled} onChange={() => toggleModulo(items)} />}
                  label={
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {modulo}{' '}
                      <Typography component="span" variant="caption" color="text.secondary">
                        ({marcados}/{items.length})
                      </Typography>
                    </Typography>
                  }
                />

                <IconButton size="small" onClick={() => toggleExpandirModulo(modulo)} aria-label={expandido ? `Colapsar ${modulo}` : `Expandir ${modulo}`}>
                  {expandido ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
                </IconButton>
              </Stack>

              <Collapse in={expandido} timeout="auto">
                <Divider sx={{ my: 1 }} />
                <Box sx={{ display: 'flex', flexDirection: 'column', pl: 1 }}>
                  {items.map((permiso) => (
                    <FormControlLabel
                      key={permiso._id}
                      control={<Checkbox size="small" checked={seleccionados.includes(permiso._id)} disabled={disabled} onChange={() => togglePermiso(permiso._id)} />}
                      label={
                        <Typography variant="body2">
                          {permiso.nombre}{' '}
                          <Typography component="span" variant="caption" color="text.secondary">
                            ({permiso.codigo})
                          </Typography>
                        </Typography>
                      }
                    />
                  ))}
                </Box>
              </Collapse>
            </Paper>
          </Grid>
        );
      })}
    </Grid>
  );
}
